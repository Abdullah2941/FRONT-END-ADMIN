'use client';
import React, { createContext, useContext, useState, useEffect } from 'react';

const AppContext = createContext();

export function AppProvider({ children }) {
  const [user, setUser] = useState(null);

  useEffect(() => {
    const saved = localStorage.getItem('sawari_admin_user');
    if (saved) setUser(JSON.parse(saved));
  }, []);

  const loginUser = (data) => {
    localStorage.setItem('sawari_admin_token', data.token);
    localStorage.setItem('sawari_admin_user', JSON.stringify(data));
    setUser(data);
  };

  const logoutUser = () => {
    localStorage.removeItem('sawari_admin_token');
    localStorage.removeItem('sawari_admin_user');
    setUser(null);
  };

  return (
    <AppContext.Provider value={{ user, loginUser, logoutUser }}>
      <div className="min-h-screen flex flex-col bg-slate-100">{children}</div>
    </AppContext.Provider>
  );
}
export const useApp = () => useContext(AppContext);
