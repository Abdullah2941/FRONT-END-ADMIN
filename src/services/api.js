const API_URL = process.env.NEXT_PUBLIC_API_URL || 'https://backend-all-one.vercel.app/api';

export async function apiRequest(endpoint, options = {}) {
  const token = typeof window !== 'undefined' ? localStorage.getItem('sawari_admin_token') : null;
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  };
  const res = await fetch(`${API_URL}${endpoint}`, { ...options, headers, cache: 'no-store' });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'API Request Failed');
  return data;
}
