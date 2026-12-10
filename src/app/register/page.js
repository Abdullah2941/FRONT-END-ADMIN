'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { apiRequest } from '../../services/api';
import { useApp } from '../../context/AppContext';

export default function AdminRegister() {
  const { loginUser } = useApp();
  const router = useRouter();
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '', city: 'Karachi', role: 'admin' });
  const [err, setErr] = useState('');

  const submit = async (e) => {
    e.preventDefault();
    try {
      const data = await apiRequest('/auth/register', { method: 'POST', body: JSON.stringify(form) });
      loginUser(data);
      router.push('/dashboard');
    } catch (error) { setErr(error.message); }
  };

  return (
    <div className="max-w-md mx-auto my-12 bg-white p-8 rounded-2xl border shadow-sm">
      <h1 className="text-2xl font-bold mb-4">Create Admin Account</h1>
      <form onSubmit={submit} className="space-y-3 text-sm">
        <input type="text" required placeholder="Admin Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full border rounded-xl p-3" />
        <input type="text" required placeholder="Phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="w-full border rounded-xl p-3" />
        <input type="email" required placeholder="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="w-full border rounded-xl p-3" />
        <input type="password" required placeholder="Password (min 6 chars)" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} className="w-full border rounded-xl p-3" />
        {err && <p className="text-xs text-rose-600 font-bold">{err}</p>}
        <button type="submit" className="w-full bg-rose-600 text-white font-bold py-3 rounded-xl">Create Admin</button>
      </form>
    </div>
  );
}
