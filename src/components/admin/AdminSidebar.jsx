import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
// Menambahkan Bell ke daftar import dari lucide-react
import { 
  BarChart3, 
  X, 
  Home, 
  LogOut, 
  LayoutDashboard, 
  Zap, 
  Users, 
  Bell 
} from 'lucide-react';

const menuItems = [
  { name: 'Overview', path: '/admin', icon: <LayoutDashboard size={18} /> },
  { name: 'Point Control', path: '/admin/points', icon: <Zap size={18} /> },
  { name: 'User Manager', path: '/admin/users', icon: <Users size={18} /> },
  // Menu baru untuk Pusat Notifikasi Global
  { name: 'Notifications', path: '/admin/notifications', icon: <Bell size={18} /> },
];

const AdminSidebar = ({ location, setIsSidebarOpen, handleLogout }) => (
  <motion.aside 
    initial={{ x: -300 }} animate={{ x: 0 }} exit={{ x: -300 }}
    className="fixed lg:static z-50 w-72 h-screen bg-slate-900 border-r border-white/5 flex flex-col p-6"
  >
    <div className="flex items-center justify-between mb-10 px-2">
      <h1 className="text-xl font-black text-white italic tracking-tighter flex items-center gap-2 uppercase">
        <BarChart3 className="text-blue-500" /> Man-Control
      </h1>
      <button className="lg:hidden" onClick={() => setIsSidebarOpen(false)}><X /></button>
    </div>

    <nav className="flex-1 space-y-2">
      {menuItems.map((item) => (
        <Link 
          key={item.path} 
          to={item.path}
          className={`flex items-center gap-3 px-4 py-3 rounded-2xl font-bold text-xs uppercase tracking-widest transition-all ${
            location.pathname === item.path 
              ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/20' 
              : 'text-slate-500 hover:bg-white/5 hover:text-slate-300'
          }`}
        >
          {item.icon} {item.name}
        </Link>
      ))}
    </nav>

    <div className="pt-6 border-t border-white/5 space-y-2">
      <Link 
        to="/dashboard" 
        className="flex items-center gap-3 px-4 py-3 rounded-2xl font-bold text-xs uppercase text-slate-500 hover:text-white transition-all"
      >
        <Home size={18} /> Back to App
      </Link>
      <button 
        onClick={handleLogout} 
        className="w-full flex items-center gap-3 px-4 py-3 rounded-2xl font-bold text-xs uppercase text-red-500 hover:bg-red-500/10 transition-all text-left"
      >
        <LogOut size={18} /> Sign Out
      </button>
    </div>
  </motion.aside>
);

export default AdminSidebar;