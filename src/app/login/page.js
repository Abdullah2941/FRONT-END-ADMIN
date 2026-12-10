'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { apiRequest } from '../../services/api';
import { useApp } from '../../context/AppContext';

export default function AdminLogin() {
  const { loginUser } = useApp();
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [err, setErr] = useState('');

  const submit = async (e) => {
    e.preventDefault();
    try {
      const data = await apiRequest('/auth/login', { method: 'POST', body: JSON.stringify({ email, password, expectedRole: 'admin' }) });
      loginUser(data);
      router.push('/dashboard');
    } catch (error) { setErr(error.message); }
  };

  return (
    <div className="max-w-md mx-auto my-16 bg-white p-8 rounded-2xl border shadow-sm">
      <h1 className="text-2xl font-bold mb-1">Admin Command Login</h1>
      <p className="text-xs text-slate-500 mb-6">Strictly for Sawari Administrators (e.g., admin@sawari.pk / Password123)</p>
      <form onSubmit={submit} className="space-y-4">
        <input type="email" required placeholder="Admin Email" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full border rounded-xl p-3 text-sm" />
        <input type="password" required placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} className="w-full border rounded-xl p-3 text-sm" />
        {err && <p className="text-xs text-rose-600 font-bold">{err}</p>}
        <button type="submit" className="w-full bg-rose-600 text-white font-bold py-3 rounded-xl">Sign In to Admin Panel</button>
      </form>
    </div>
  );
}
