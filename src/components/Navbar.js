'use client';
import Link from 'next/link';
import { useApp } from '../context/AppContext';
import { ShieldAlert, LogOut } from 'lucide-react';

export default function Navbar() {
  const { user, logoutUser } = useApp();
  return (
    <nav className="bg-slate-950 text-white sticky top-0 z-50 border-b border-rose-900/50 shadow-lg">
      <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2.5">
          <div className="bg-rose-600 p-2 rounded-lg text-white"><ShieldAlert className="w-5 h-5" /></div>
          <div>
            <span className="font-bold text-lg">Sawari Command</span>
            <span className="ml-2 text-[11px] bg-rose-950 text-rose-300 border border-rose-700 px-2 py-0.5 rounded-full">Master Admin Panel</span>
          </div>
        </Link>
        <div className="flex items-center gap-5 text-sm font-medium">
          {user && <Link href="/dashboard" className="text-rose-300 hover:text-white font-bold">Control Dashboard</Link>}
          <a href="https://frontend-client-six-green.vercel.app" target="_blank" rel="noreferrer" className="hidden md:inline text-xs text-emerald-300 hover:underline">Client Portal ↗</a>
          <a href="https://frontend-owner-zeta.vercel.app" target="_blank" rel="noreferrer" className="hidden md:inline text-xs text-amber-300 hover:underline">Owner Portal ↗</a>
          {user ? (
            <div className="flex items-center gap-3">
              <span className="text-xs font-semibold">{user.name}</span>
              <button onClick={logoutUser} className="bg-rose-600 p-1.5 rounded-lg"><LogOut className="w-4 h-4" /></button>
            </div>
          ) : (
            <Link href="/login" className="px-4 py-1.5 text-xs bg-rose-600 text-white font-bold rounded-lg">Admin Sign In</Link>
          )}
        </div>
      </div>
    </nav>
  );
}
