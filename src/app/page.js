'use client';
import Link from 'next/link';
import { useApp } from '../context/AppContext';
import { ShieldCheck, Lock } from 'lucide-react';

export default function AdminLanding() {
  const { user } = useApp();
  return (
    <div className="max-w-xl mx-auto my-20 bg-white p-10 rounded-3xl border shadow-lg text-center">
      <div className="w-14 h-14 bg-rose-100 text-rose-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
        <Lock className="w-7 h-7" />
      </div>
      <h1 className="text-3xl font-extrabold text-slate-900">Sawari Master Admin Portal</h1>
      <p className="text-sm text-slate-600 mt-2 mb-8">
        Restricted control center for Sindh Excise vehicle verification, blocked plate registry, user governance, trip monitoring, and security audit logs.
      </p>
      {user ? (
        <Link href="/dashboard" className="inline-flex items-center gap-2 bg-rose-600 text-white font-bold px-8 py-3.5 rounded-xl">
          <ShieldCheck className="w-5 h-5" /> Open Master Control Dashboard
        </Link>
      ) : (
        <Link href="/login" className="inline-flex items-center gap-2 bg-slate-900 text-white font-bold px-8 py-3.5 rounded-xl">
          Authenticate as Administrator
        </Link>
      )}
    </div>
  );
}
