'use client';
import { useState, useEffect } from 'react';
import { apiRequest } from '../../services/api';
import { useApp } from '../../context/AppContext';
import { CheckCircle2, XCircle, Ban, Trash2, DollarSign, Bus, Users, FileText } from 'lucide-react';

export default function AdminDashboard() {
  const { user } = useApp();
  const [data, setData] = useState(null);
  const [tab, setTab] = useState('vehicles');
  const [plateForm, setPlateForm] = useState({ plateNumber: '', reason: '' });

  const load = () => apiRequest('/admin/overview').then(setData).catch(console.error);
  useEffect(() => { if (user?.role === 'admin') load(); }, [user]);

  const verify = async (id, status, blockPlate = false) => {
    const reason = status === 'rejected' ? prompt('Rejection reason:', 'Sindh Excise Record Mismatch') : '';
    if (status === 'rejected' && reason === null) return;
    await apiRequest(`/admin/vehicles/${id}/verify`, {
      method: 'PUT',
      body: JSON.stringify({ verificationStatus: status, exciseChecked: status === 'verified', ownerCnicVerified: status === 'verified', licenseVerified: status === 'verified', rejectionReason: reason, blockPlate }),
    });
    load();
  };

  const blockPlateSubmit = async (e) => {
    e.preventDefault();
    await apiRequest('/admin/blocked-plates', { method: 'POST', body: JSON.stringify(plateForm) });
    setPlateForm({ plateNumber: '', reason: '' });
    load();
  };

  const unblock = async (id) => {
    await apiRequest(`/admin/blocked-plates/${id}`, { method: 'DELETE' });
    load();
  };

  const toggleUser = async (u) => {
    await apiRequest(`/admin/users/${u._id}`, { method: 'PUT', body: JSON.stringify({ isSuspended: !u.isSuspended }) });
    load();
  };

  const deleteVeh = async (id) => {
    if (!confirm('Delete vehicle permanently?')) return;
    await apiRequest(`/admin/vehicles/${id}`, { method: 'DELETE' });
    load();
  };

  if (!user || user.role !== 'admin') return <div className="p-10 text-center font-bold text-rose-600">Unauthorized: Admin Login Required.</div>;
  if (!data) return <div className="p-10 text-center">Loading Master Command Data...</div>;

  const { stats, users, vehicles, bookings, blockedPlates, logs } = data;

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-extrabold">Master Control Dashboard</h1>
        <button onClick={load} className="bg-slate-900 text-white text-xs font-bold px-4 py-2 rounded-lg">Refresh</button>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <div className="bg-white p-5 rounded-2xl border">
          <span className="text-xs text-slate-500 font-bold flex items-center justify-between">REVENUE <DollarSign className="w-4 h-4 text-emerald-600" /></span>
          <p className="text-2xl font-extrabold mt-2">PKR {stats.totalRevenue.toLocaleString()}</p>
        </div>
        <div className="bg-white p-5 rounded-2xl border">
          <span className="text-xs text-slate-500 font-bold flex items-center justify-between">PENDING / VERIFIED <Bus className="w-4 h-4 text-amber-600" /></span>
          <p className="text-2xl font-extrabold mt-2">{stats.pendingVehicles} / {stats.verifiedVehicles}</p>
        </div>
        <div className="bg-white p-5 rounded-2xl border">
          <span className="text-xs text-slate-500 font-bold flex items-center justify-between">USERS / OWNERS <Users className="w-4 h-4 text-sky-600" /></span>
          <p className="text-2xl font-extrabold mt-2">{stats.totalUsers} ({stats.totalOwners})</p>
        </div>
        <div className="bg-white p-5 rounded-2xl border">
          <span className="text-xs text-slate-500 font-bold flex items-center justify-between">BLOCKED PLATES <Ban className="w-4 h-4 text-rose-600" /></span>
          <p className="text-2xl font-extrabold text-rose-600 mt-2">{stats.blockedPlatesCount}</p>
        </div>
      </div>

      <div className="flex flex-wrap gap-2 mb-6">
        {['vehicles', 'plates', 'bookings', 'users', 'logs'].map((t) => (
          <button key={t} onClick={() => setTab(t)} className={`px-4 py-2 rounded-xl text-xs font-bold uppercase ${tab === t ? 'bg-rose-600 text-white' : 'bg-white border text-slate-700'}`}>
            {t}
          </button>
        ))}
      </div>

      {tab === 'vehicles' && (
        <div className="bg-white rounded-2xl border overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 border-b text-xs uppercase text-slate-500">
              <tr><th className="p-4">Vehicle</th><th className="p-4">Owner</th><th className="p-4">Status</th><th className="p-4">Sindh Excise Actions</th></tr>
            </thead>
            <tbody className="divide-y">
              {vehicles.map((v) => (
                <tr key={v._id}>
                  <td className="p-4 font-bold">{v.title} <span className="font-mono text-xs bg-slate-100 px-2 py-0.5 rounded">{v.plateNumber}</span></td>
                  <td className="p-4 text-xs">{v.owner?.name} ({v.owner?.cnic || 'CNIC OK'})</td>
                  <td className="p-4 text-xs font-bold uppercase">{v.verificationStatus}</td>
                  <td className="p-4 flex gap-2">
                    <button onClick={() => verify(v._id, 'verified')} className="bg-emerald-600 text-white text-xs font-bold px-3 py-1.5 rounded flex items-center gap-1"><CheckCircle2 className="w-3.5 h-3.5" /> Verify</button>
                    <button onClick={() => verify(v._id, 'rejected', true)} className="bg-rose-600 text-white text-xs font-bold px-3 py-1.5 rounded flex items-center gap-1"><XCircle className="w-3.5 h-3.5" /> Reject & Block</button>
                    <button onClick={() => deleteVeh(v._id)} className="bg-slate-200 p-1.5 rounded"><Trash2 className="w-4 h-4" /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'plates' && (
        <div className="grid md:grid-cols-3 gap-6">
          <form onSubmit={blockPlateSubmit} className="bg-white p-6 rounded-2xl border space-y-3 h-fit">
            <h3 className="font-bold text-rose-700">Block Number Plate</h3>
            <input type="text" required placeholder="Plate (AX-0099)" value={plateForm.plateNumber} onChange={(e) => setPlateForm({ ...plateForm, plateNumber: e.target.value })} className="w-full border rounded p-2 text-sm uppercase" />
            <input type="text" required placeholder="Reason" value={plateForm.reason} onChange={(e) => setPlateForm({ ...plateForm, reason: e.target.value })} className="w-full border rounded p-2 text-sm" />
            <button type="submit" className="w-full bg-rose-600 text-white text-sm font-bold py-2 rounded-xl">Block Plate</button>
          </form>
          <div className="md:col-span-2 bg-white rounded-2xl border overflow-hidden">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 border-b text-xs"><tr><th className="p-4">Plate</th><th className="p-4">Reason</th><th className="p-4">Action</th></tr></thead>
              <tbody className="divide-y">
                {blockedPlates.map((p) => (
                  <tr key={p._id}>
                    <td className="p-4 font-mono font-bold text-rose-700">{p.plateNumber}</td>
                    <td className="p-4 text-xs">{p.reason}</td>
                    <td className="p-4"><button onClick={() => unblock(p._id)} className="bg-slate-900 text-white text-xs px-3 py-1 rounded">Manual Unblock</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'bookings' && (
        <div className="bg-white rounded-2xl border overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 border-b text-xs"><tr><th className="p-4">Route</th><th className="p-4">Plate</th><th className="p-4">Fare</th><th className="p-4">Status</th></tr></thead>
            <tbody className="divide-y">
              {bookings.map((b) => (
                <tr key={b._id}>
                  <td className="p-4">{b.pickupLocation} → {b.dropoffLocation} ({b.tripDate})</td>
                  <td className="p-4 font-mono text-xs">{b.vehicle?.plateNumber}</td>
                  <td className="p-4 font-bold">PKR {b.totalAmount.toLocaleString()}</td>
                  <td className="p-4 text-xs uppercase font-bold">{b.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'users' && (
        <div className="bg-white rounded-2xl border overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 border-b text-xs"><tr><th className="p-4">Name</th><th className="p-4">Role</th><th className="p-4">Status</th><th className="p-4">Action</th></tr></thead>
            <tbody className="divide-y">
              {users.map((u) => (
                <tr key={u._id}>
                  <td className="p-4">{u.name} ({u.email})</td>
                  <td className="p-4 uppercase text-xs font-bold">{u.role}</td>
                  <td className="p-4 text-xs">{u.isSuspended ? 'Suspended' : 'Active'}</td>
                  <td className="p-4">
                    {u.role !== 'admin' && (
                      <button onClick={() => toggleUser(u)} className={`text-xs text-white font-bold px-3 py-1 rounded ${u.isSuspended ? 'bg-emerald-600' : 'bg-rose-600'}`}>
                        {u.isSuspended ? 'Activate' : 'Suspend'}
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'logs' && (
        <div className="bg-white rounded-2xl border p-6 space-y-2">
          <h3 className="font-bold flex items-center gap-2"><FileText className="w-4 h-4 text-rose-600" /> Audit Logs</h3>
          {logs.map((l) => (
            <div key={l._id} className="text-xs bg-slate-50 p-2.5 rounded flex justify-between">
              <span><strong>[{l.action}]</strong> {l.details} ({l.actorName})</span>
              <span className="text-slate-400">{new Date(l.createdAt).toLocaleString()}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
