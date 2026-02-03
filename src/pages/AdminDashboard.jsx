import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { db } from '../lib/firebase';
import { collection, getCountFromServer, query, where } from 'firebase/firestore';
import { RefreshCcw, Menu } from 'lucide-react';
import { AnimatePresence } from 'framer-motion';

// Import Komponen Admin
import AdminSidebar from '../components/admin/AdminSidebar';
import AdminStats from '../components/admin/AdminStats';
import AdminModerationTable from '../components/admin/AdminModerationTable';

// IMPORT MONITORING REAL-TIME
import LiveActivityFeed from '../components/admin/monitoring/LiveActivityFeed';
import RadarMap from '../components/admin/monitoring/RadarMap'; // Mengganti RadarHeatmap
import TicketHub from '../components/admin/monitoring/TicketHub';

const AdminDashboard = () => {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [stats, setStats] = useState({ totalUsers: 0, totalTrans: 0, premiumUsers: 0 });
  const [loading, setLoading] = useState(true);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const fetchAdminData = async () => {
    setLoading(true);
    try {
      const userCol = collection(db, "users");
      const transCol = collection(db, "transactions");
      const [userSnap, transSnap, premiumSnap] = await Promise.all([
        getCountFromServer(userCol),
        getCountFromServer(transCol),
        getCountFromServer(query(userCol, where("membershipTier", "!=", "free")))
      ]);
      setStats({
        totalUsers: userSnap.data().count,
        totalTrans: transSnap.data().count,
        premiumUsers: premiumSnap.data().count
      });
    } catch (err) { console.error(err); } finally { setLoading(false); }
  };

  useEffect(() => { fetchAdminData(); }, []);

  const handleLogout = async () => {
    if (window.confirm("Keluar dari Admin Panel?")) {
      try { await logout(); navigate("/login"); } catch (err) { console.error(err); }
    }
  };



  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 flex overflow-hidden font-sans">
      <AnimatePresence>
        {(isSidebarOpen || window.innerWidth > 1024) && (
          <AdminSidebar
            location={location}
            setIsSidebarOpen={setIsSidebarOpen}
            handleLogout={handleLogout}
          />
        )}
      </AnimatePresence>

      <main className="flex-1 h-screen overflow-y-auto p-6 lg:p-12 custom-scrollbar">
        {/* Mobile Toggle */}
        <button onClick={() => setIsSidebarOpen(true)} className="lg:hidden p-3 bg-slate-900 rounded-xl mb-6 border border-white/10">
          <Menu />
        </button>

        <div className="max-w-6xl mx-auto space-y-10">
          {/* 1. HEADER SECTION */}
          <header className="flex justify-between items-center">
            <div>
              <h2 className="text-3xl font-black text-white italic tracking-tighter uppercase">System Overview</h2>
              <p className="text-slate-500 text-[10px] font-black uppercase tracking-[0.3em] mt-1">
                Status: <span className="text-emerald-500 animate-pulse">Online & Map Active</span>
              </p>
            </div>
            <button onClick={fetchAdminData} className="p-3 bg-slate-900 border border-white/5 rounded-2xl hover:border-blue-500/50 transition-all">
              <RefreshCcw size={20} className={loading ? "animate-spin" : ""} />
            </button>
          </header>

          {/* 2. STATS SECTION */}
          <AdminStats stats={stats} />

          {/* 3. MONITORING GRID */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="space-y-8">
              {/* Peta Interaktif Leaflet */}
              <RadarMap />

              {/* Feed Aktivitas Real-time */}
              <LiveActivityFeed />
            </div>

            {/* 4. TICKET MANAGEMENT */}
            <div className="h-full">
              <TicketHub />
            </div>
          </div>

          {/* 5. HISTORY & MODERATION TABLE */}
          <AdminModerationTable />
        </div>
      </main>
    </div>
  );
};

export default AdminDashboard;