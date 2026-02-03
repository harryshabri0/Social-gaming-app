import React, { useState } from 'react'; 
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useUserProfile, useNotifications, useFriendRequests } from '../hooks/useSubscriptions'; 
import { acceptFriendRequest, cancelFriendRequest } from '../lib/database';
import { 
  Zap, 
  Users, 
  LogOut, 
  Bell, 
  PlusCircle, 
  LayoutDashboard,
  Settings,
  ShieldAlert,
  UserCheck,
  UserX,
  Clock
} from 'lucide-react';
import { toast } from 'react-hot-toast';

// Import Komponen-komponen pendukung
import ManCard from '../components/dashboard/ManCard';
import TransactionFeed from '../components/dashboard/TransactionFeed';
import Leaderboard from '../components/social/Leaderboard';
import NearbyRadar from '../components/dashboard/NearbyRadar';
import NotificationDropdown from '../components/dashboard/NotificationDropdown';
import TopUpModal from '../components/social/TopUpModal'; // Import Komponen Baru
import { DashboardSkeleton } from '../components/ui/Skeleton';

const Dashboard = () => {
  const { user, logout } = useAuth();
  const profile = useUserProfile(user?.uid);
  const { unreadCount } = useNotifications(user?.uid); 
  const pendingRequests = useFriendRequests(user?.uid);
  
  const [showNotif, setShowNotif] = useState(false);
  const [isTopUpOpen, setIsTopUpOpen] = useState(false); // State Modal Top Up
  
  const navigate = useNavigate();

  const handleLogout = async () => {
    const confirmLogout = window.confirm("Apakah Anda yakin ingin mengakhiri sesi Man Card?");
    if (confirmLogout) {
      try {
        await logout();
        navigate("/login");
      } catch (err) {
        console.error("Gagal Logout:", err);
      }
    }
  };

  const handleAccept = async (reqId, senderId, senderName) => {
    const res = await acceptFriendRequest(reqId, user.uid, senderId);
    if (res.success) toast.success(`Sekarang berteman dengan ${senderName}!`);
  };

  const handleDecline = async (reqId) => {
    const res = await cancelFriendRequest(reqId);
    if (res.success) toast.error("Permintaan ditolak.");
  };

  if (!profile) return <DashboardSkeleton />;

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 selection:bg-blue-600/30">
      
      {/* 1. SIDEBAR */}
      <aside className="fixed top-0 left-0 hidden h-full w-64 border-r border-white/5 bg-slate-900 lg:block z-50">
        <div className="flex h-full flex-col p-6">
          <div className="mb-10 flex items-center gap-3 px-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 shadow-lg shadow-blue-600/20">
              <Zap className="text-white" size={24} fill="currentColor" />
            </div>
            <h1 className="text-xl font-black italic tracking-tighter text-white uppercase">
              MAN<span className="text-blue-500">CARD</span>
            </h1>
          </div>

          <nav className="flex-1 space-y-2">
            <Link to="/dashboard" className="flex items-center gap-3 rounded-2xl bg-blue-600 px-4 py-3 font-bold text-white shadow-lg shadow-blue-600/20">
              <LayoutDashboard size={20} /> Dashboard
            </Link>
            <Link to="/social" className="flex items-center gap-3 rounded-2xl px-4 py-3 font-medium text-slate-400 transition-all hover:bg-white/5 hover:text-white">
              <Users size={20} /> Find Gamers
            </Link>
            {user?.role === 'admin' && (
              <Link to="/admin" className="flex items-center gap-3 rounded-2xl px-4 py-3 font-bold text-amber-500 transition-all hover:bg-amber-500/10 hover:text-amber-400 border border-amber-500/20 mt-4">
                <ShieldAlert size={20} /> Admin Panel
              </Link>
            )}
            <Link to="/settings" className="flex items-center gap-3 rounded-2xl px-4 py-3 font-medium text-slate-400 transition-all hover:bg-white/5 hover:text-white">
              <Settings size={20} /> Settings
            </Link>
          </nav>

          <button onClick={handleLogout} className="mt-auto flex items-center gap-3 rounded-2xl px-4 py-3 font-bold text-slate-500 transition-all hover:bg-red-500/10 hover:text-red-500">
            <LogOut size={20} /> Log Out
          </button>
        </div>
      </aside>

      {/* 2. BOTTOM NAV (Mobile) */}
      <nav className="fixed bottom-0 left-0 z-40 flex w-full items-center justify-around border-t border-white/5 bg-slate-900/80 p-4 backdrop-blur-xl lg:hidden">
        <Link to="/dashboard" className="flex flex-col items-center gap-1 text-blue-500">
          <LayoutDashboard size={24} />
          <span className="text-[10px] font-bold uppercase tracking-tighter">Home</span>
        </Link>
        <Link to="/social" className="flex flex-col items-center gap-1 text-slate-500">
          <Users size={24} />
          <span className="text-[10px] font-bold uppercase tracking-tighter">Social</span>
        </Link>
        <button onClick={handleLogout} className="flex flex-col items-center gap-1 text-slate-500">
          <LogOut size={24} />
          <span className="text-[10px] font-bold uppercase tracking-tighter">Exit</span>
        </button>
      </nav>

      {/* 3. MAIN CONTENT AREA */}
      <main className="min-h-screen pb-24 lg:pl-64">
        <div className="mx-auto max-w-7xl p-4 lg:p-10">
          
          <header className="mb-10 flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-black text-white lg:text-3xl tracking-tight uppercase italic">
                Hello, {profile?.displayName?.split(' ')[0] || 'Gamer'}!
              </h2>
              {/* TOMBOL TOP UP DITAMBAHKAN DI SINI */}
              <div className="flex items-center gap-2 mt-1">
                <p className="text-sm font-medium text-slate-500">
                  You have <span className="text-white font-black">{profile?.points || 0}</span> Respect Points today.
                </p>
                <button 
                  onClick={() => setIsTopUpOpen(true)}
                  className="flex items-center gap-1 px-2 py-0.5 bg-amber-500 hover:bg-amber-400 text-slate-900 text-[10px] font-black uppercase rounded-lg transition-all active:scale-90 shadow-lg shadow-amber-500/20"
                  title="Top Up Points"
                >
                  <Zap size={10} fill="currentColor" /> Top Up
                </button>
              </div>
            </div>

            <div className="relative">
              <button 
                onClick={() => setShowNotif(!showNotif)}
                className={`relative rounded-2xl border p-3 transition-all active:scale-95 ${
                  showNotif 
                  ? 'bg-blue-600 border-blue-400 text-white' 
                  : 'border-white/10 bg-slate-900 text-slate-400 hover:border-blue-500/50 hover:text-blue-500'
                }`}
              >
                <Bell size={24} />
                {unreadCount > 0 && (
                  <span className="absolute -right-1 -top-1 h-5 w-5 flex items-center justify-center rounded-full border-2 border-slate-950 bg-red-500 text-[10px] font-bold text-white animate-bounce">
                    {unreadCount}
                  </span>
                )}
              </button>

              <NotificationDropdown 
                uid={user?.uid} 
                isOpen={showNotif} 
                onClose={() => setShowNotif(false)} 
              />
            </div>
          </header>

          <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
            <div className="space-y-8 lg:col-span-2">
              <section><ManCard /></section>
              <section><TransactionFeed /></section>
            </div>

            <div className="space-y-8">
              {pendingRequests.length > 0 && (
                <section className="bg-slate-900 border-2 border-blue-600/20 rounded-[32px] p-6 shadow-xl shadow-blue-600/5 overflow-hidden relative">
                   <div className="absolute top-0 right-0 p-3 opacity-10">
                      <Clock size={60} className="text-blue-500" />
                   </div>
                   <h3 className="text-xs font-black text-blue-400 uppercase tracking-widest mb-4 flex items-center gap-2">
                      <Users size={14} /> Friend Requests ({pendingRequests.length})
                   </h3>
                   <div className="space-y-3">
                      {pendingRequests.map((req) => (
                        <div key={req.id} className="flex items-center justify-between bg-white/5 border border-white/5 p-4 rounded-2xl group transition-all">
                          <div>
                            <p className="text-sm font-bold text-white">{req.senderName}</p>
                            <p className="text-[10px] text-slate-500 uppercase font-black">Wants to be friends</p>
                          </div>
                          <div className="flex gap-2">
                            <button 
                              onClick={() => handleAccept(req.id, req.senderId, req.senderName)}
                              className="p-2 bg-blue-600 text-white rounded-xl hover:bg-blue-500 transition-all active:scale-90"
                              title="Accept"
                            >
                              <UserCheck size={18} />
                            </button>
                            <button 
                              onClick={() => handleDecline(req.id)}
                              className="p-2 bg-slate-800 text-slate-400 rounded-xl hover:bg-red-500 hover:text-white transition-all active:scale-90"
                              title="Decline"
                            >
                              <UserX size={18} />
                            </button>
                          </div>
                        </div>
                      ))}
                   </div>
                </section>
              )}

              <NearbyRadar />
              <Leaderboard />
              
              <div className="relative overflow-hidden rounded-[32px] bg-linear-to-br from-blue-600 to-indigo-700 p-8 shadow-xl shadow-blue-600/20 group transition-all">
                <div className="relative z-10">
                  <h3 className="mb-2 text-xl font-bold text-white tracking-tight italic">Expand Your Circle</h3>
                  <p className="mb-6 text-xs text-blue-100 opacity-80 leading-relaxed">
                    Temukan gamer lain di sekitarmu dan kumpulkan poin respek.
                  </p>
                  <Link to="/social" className="flex w-full items-center justify-center gap-2 rounded-2xl bg-white py-4 text-xs font-black uppercase tracking-widest text-blue-600 transition-all active:scale-95 shadow-lg">
                    <PlusCircle size={18} /> Find People
                  </Link>
                </div>
                <Zap className="absolute -bottom-6 -right-6 h-32 w-32 text-white/10 group-hover:rotate-12 transition-transform duration-500" fill="currentColor" />
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* RENDER MODAL TOP UP SECARA KONDISIONAL */}
      {isTopUpOpen && (
        <TopUpModal 
          uid={user?.uid} 
          onClose={() => setIsTopUpOpen(false)} 
        />
      )}
    </div>
  );
};

export default Dashboard;