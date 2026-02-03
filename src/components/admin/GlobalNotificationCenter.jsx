import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom'; // IMPORT BARU
import { db } from '../../lib/firebase';
import { 
  collection, 
  addDoc, 
  getDocs, 
  serverTimestamp, 
  query, 
  orderBy, 
  limit, 
  onSnapshot 
} from 'firebase/firestore';
// TAMBAHKAN ArrowLeft di sini
import { Megaphone, Send, Bell, Loader2, ShieldAlert, ArrowLeft } from 'lucide-react'; 
import { toast } from 'react-hot-toast';

const GlobalNotificationCenter = () => {
  const navigate = useNavigate(); // INISIALISASI NAVIGASI
  const [broadcast, setBroadcast] = useState({ title: '', message: '' });
  const [isSending, setIsSending] = useState(false);
  const [progress, setProgress] = useState(0);
  const [systemAlerts, setSystemAlerts] = useState([]);

  // 1. MONITORING: System Alert (Transaksi Mencurigakan)
  useEffect(() => {
    const q = query(collection(db, "transactions"), orderBy("timestamp", "desc"), limit(10));
    const unsub = onSnapshot(q, (snap) => {
      const suspicious = snap.docs
        .map(d => ({ id: d.id, ...d.data() }))
        .filter(tx => tx.pointsChanged > 500);
      setSystemAlerts(suspicious);
    });
    return unsub;
  }, []);

  // 2. LOGIC: Broadcast Message
  const handleBroadcast = async (e) => {
    e.preventDefault();
    if (!broadcast.title || !broadcast.message) return toast.error("Isi semua bidang!");
    if (!window.confirm("Kirim pengumuman ini ke SELURUH user?")) return;

    setIsSending(true);
    setProgress(0);

    try {
      const userSnap = await getDocs(collection(db, "users"));
      const totalUsers = userSnap.docs.length;
      let sentCount = 0;

      for (const userDoc of userSnap.docs) {
        await addDoc(collection(db, "notifications"), {
          recipientId: userDoc.id,
          title: broadcast.title,
          message: broadcast.message,
          type: "SYSTEM_BROADCAST",
          read: false,
          timestamp: serverTimestamp()
        });
        sentCount++;
        setProgress(Math.round((sentCount / totalUsers) * 100));
      }

      toast.success(`Broadcast terkirim ke ${sentCount} user!`);
      setBroadcast({ title: '', message: '' });
    } catch (err) {
      toast.error("Gagal mengirim broadcast");
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className="p-6 bg-slate-950 min-h-screen text-white font-sans">
      
      {/* TOMBOL KEMBALI (Navigasi Cepat) */}
      <div className="max-w-7xl mx-auto mb-6">
        <button 
          onClick={() => navigate('/admin')} 
          className="flex items-center gap-2 text-slate-500 hover:text-blue-400 transition-all group"
        >
          <div className="p-2 bg-slate-900 border border-white/5 rounded-xl group-hover:border-blue-500/50">
            <ArrowLeft size={16} className="group-hover:-translate-x-1 transition-transform" />
          </div>
          <span className="text-[10px] font-black uppercase tracking-[0.2em]">Back to Admin Center</span>
        </button>
      </div>

      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* KOLOM 1 & 2: Broadcast Form */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-slate-900 border border-blue-500/20 p-8 rounded-[40px] shadow-2xl relative overflow-hidden">
            <h2 className="text-2xl font-black italic tracking-tighter uppercase flex items-center gap-3 mb-8">
              <Megaphone className="text-blue-500" /> Broadcast Station
            </h2>

            <form onSubmit={handleBroadcast} className="space-y-6 relative z-10">
              <div>
                <label className="text-[10px] text-slate-500 font-black uppercase tracking-widest mb-2 block">Announcement Title</label>
                <input 
                  type="text" 
                  value={broadcast.title}
                  onChange={e => setBroadcast({...broadcast, title: e.target.value})}
                  placeholder="e.g., Maintenance Update"
                  className="w-full bg-slate-950 border border-white/5 rounded-2xl px-6 py-4 text-sm focus:border-blue-500 outline-none transition-all"
                />
              </div>
              <div>
                <label className="text-[10px] text-slate-500 font-black uppercase tracking-widest mb-2 block">Message Content</label>
                <textarea 
                  rows="4"
                  value={broadcast.message}
                  onChange={e => setBroadcast({...broadcast, message: e.target.value})}
                  placeholder="Write your global message here..."
                  className="w-full bg-slate-950 border border-white/5 rounded-2xl px-6 py-4 text-sm focus:border-blue-500 outline-none transition-all resize-none"
                />
              </div>

              {isSending && (
                <div className="space-y-2">
                  <div className="flex justify-between text-[10px] font-black text-blue-400 uppercase">
                    <span>Transmitting Data...</span>
                    <span>{progress}%</span>
                  </div>
                  <div className="h-2 bg-slate-950 rounded-full overflow-hidden border border-white/5">
                    <div className="h-full bg-blue-500 transition-all duration-300" style={{ width: `${progress}%` }} />
                  </div>
                </div>
              )}

              <button 
                disabled={isSending}
                className="w-full bg-blue-600 hover:bg-blue-500 py-5 rounded-3xl font-black uppercase tracking-[0.2em] text-xs flex items-center justify-center gap-3 transition-all active:scale-95 disabled:opacity-50 shadow-xl shadow-blue-600/20"
              >
                {isSending ? <Loader2 className="animate-spin" size={18} /> : <Send size={18} />}
                {isSending ? "Broadcasting..." : "Execute Global Broadcast"}
              </button>
            </form>
          </div>
        </div>

        {/* KOLOM 3: System Alerts */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-slate-900 border border-red-500/20 p-6 rounded-[32px] h-full">
            <h3 className="text-sm font-black uppercase tracking-widest text-red-500 flex items-center gap-2 mb-6">
              <ShieldAlert size={18} /> Anti-Fraud Alerts
            </h3>
            
            <div className="space-y-4">
              {systemAlerts.map(alert => (
                <div key={alert.id} className="bg-red-500/5 border border-red-500/10 p-4 rounded-2xl flex flex-col gap-2">
                  <div className="flex justify-between items-start">
                    <span className="bg-red-500 text-[8px] font-black px-2 py-0.5 rounded text-white uppercase">High Value</span>
                  </div>
                  <p className="text-[11px] font-bold text-slate-200">
                    User <span className="text-red-400">{alert.senderId?.substring(0,6)}</span> mentransfer <span className="text-emerald-400">{alert.pointsChanged} Poin</span>.
                  </p>
                </div>
              ))}
              {systemAlerts.length === 0 && (
                <div className="text-center py-20">
                  <Bell className="mx-auto text-slate-800 mb-2" size={32} />
                  <p className="text-[10px] text-slate-600 font-black uppercase tracking-widest">System Secure</p>
                </div>
              )}
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};

export default GlobalNotificationCenter;