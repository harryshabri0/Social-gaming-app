import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom'; // Import useNavigate
import { db } from '../../lib/firebase';
import { 
  collection, 
  addDoc, 
  updateDoc, 
  doc, 
  increment, 
  serverTimestamp, 
  onSnapshot, 
  query, 
  orderBy, 
  limit,
  deleteDoc
} from 'firebase/firestore';
import { Zap, Activity, RotateCcw, Send, TrendingUp, ArrowLeft } from 'lucide-react'; // Tambah ArrowLeft
import { toast } from 'react-hot-toast';

const BalanceControlPanel = () => {
  const navigate = useNavigate(); // Hook navigasi
  
  // States
  const [refillData, setRefillData] = useState({ uid: '', amount: 0, reason: 'SYSTEM_REFILL' });
  const [totalCirculation, setTotalCirculation] = useState(0);
  const [recentTransactions, setRecentTransactions] = useState([]);
  const [isProcessing, setIsProcessing] = useState(false);

  // 1. Point Circulation Watcher
  useEffect(() => {
    const unsub = onSnapshot(collection(db, "users"), (snapshot) => {
      const total = snapshot.docs.reduce((acc, doc) => acc + (doc.data().points || 0), 0);
      setTotalCirculation(total);
    });

    const qTx = query(collection(db, "transactions"), orderBy("timestamp", "desc"), limit(10));
    const unsubTx = onSnapshot(qTx, (snapshot) => {
      setRecentTransactions(snapshot.docs.map(d => ({ id: d.id, ...d.data() })));
    });

    return () => { unsub(); unsubTx(); };
  }, []);

  // 2. Manual Refill Logic
  const handleManualRefill = async (e) => {
    e.preventDefault();
    if (refillData.amount <= 0 || !refillData.uid) return toast.error("Data tidak valid!");

    setIsProcessing(true);
    try {
      const userRef = doc(db, "users", refillData.uid);
      await updateDoc(userRef, { points: increment(Number(refillData.amount)) });

      await addDoc(collection(db, "transactions"), {
        senderId: "SYSTEM_TOPUP",
        receiverId: refillData.uid,
        pointsChanged: Number(refillData.amount),
        actionLabel: refillData.reason,
        timestamp: serverTimestamp()
      });

      toast.success(`Berhasil refill ${refillData.amount} Poin!`);
      setRefillData({ uid: '', amount: 0, reason: 'SYSTEM_REFILL' });
    } catch (err) {
      console.error(err);
      toast.error("Gagal melakukan refill");
    } finally {
      setIsProcessing(false);
    }
  };

  // 3. Transaction Reversal
  const handleReversal = async (tx) => {
    if (!window.confirm("Yakin ingin membatalkan transaksi ini? Poin akan dikembalikan.")) return;

    try {
      if (tx.receiverId) {
        await updateDoc(doc(db, "users", tx.receiverId), { points: increment(-tx.pointsChanged) });
      }
      if (tx.senderId && tx.senderId !== "SYSTEM_TOPUP") {
        await updateDoc(doc(db, "users", tx.senderId), { points: increment(tx.pointsChanged) });
      }
      await deleteDoc(doc(db, "transactions", tx.id));
      toast.success("Transaksi berhasil dibatalkan!");
    } catch (err) {
      toast.error("Gagal membatalkan transaksi");
    }
  };

  return (
    <div className="bg-slate-950 min-h-screen p-6 text-white">
      {/* Tombol Kembali (Sticky at Top) */}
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

      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* COLUMN 1: Watcher & Form */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-slate-900 border border-blue-500/30 p-6 rounded-[32px] relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-all">
              <TrendingUp size={80} />
            </div>
            <p className="text-slate-400 text-xs font-black uppercase tracking-widest mb-2">Total Circulation</p>
            <h2 className="text-4xl font-black italic tracking-tighter text-blue-400">
              {totalCirculation.toLocaleString()} <span className="text-sm text-slate-500">PTS</span>
            </h2>
            <div className="mt-4 flex items-center gap-2 text-[10px] text-emerald-500 font-bold uppercase">
              <Activity size={12} /> System Status: Healthy
            </div>
          </div>

          <div className="bg-slate-900 border border-white/5 p-6 rounded-[32px]">
            <h3 className="text-sm font-black uppercase tracking-widest mb-6 flex items-center gap-2 text-amber-500">
              <Zap size={16} fill="currentColor" /> Manual Refill
            </h3>
            <form onSubmit={handleManualRefill} className="space-y-4">
              <div>
                <label className="text-[10px] text-slate-500 font-black uppercase mb-1 block">Target UID</label>
                <input 
                  type="text" 
                  value={refillData.uid}
                  onChange={e => setRefillData({...refillData, uid: e.target.value})}
                  placeholder="Paste UID here..."
                  className="w-full bg-slate-950 border border-white/10 rounded-xl px-4 py-3 text-sm focus:border-amber-500 outline-none transition-all"
                />
              </div>
              <div>
                <label className="text-[10px] text-slate-500 font-black uppercase mb-1 block">Amount</label>
                <input 
                  type="number" 
                  value={refillData.amount}
                  onChange={e => setRefillData({...refillData, amount: e.target.value})}
                  className="w-full bg-slate-950 border border-white/10 rounded-xl px-4 py-3 text-sm focus:border-amber-500 outline-none"
                />
              </div>
              <button 
                disabled={isProcessing}
                className="w-full bg-amber-600 hover:bg-amber-500 py-4 rounded-2xl font-black uppercase tracking-widest text-[10px] flex items-center justify-center gap-2 transition-all active:scale-95 disabled:opacity-50 shadow-lg shadow-amber-600/10"
              >
                <Send size={14} /> {isProcessing ? "Processing..." : "Inject Points"}
              </button>
            </form>
          </div>
        </div>

        {/* COLUMN 2 & 3: Recent Activity */}
        <div className="lg:col-span-2 bg-slate-900 border border-white/5 rounded-[32px] p-6">
          <h3 className="text-sm font-black uppercase tracking-widest mb-6 flex items-center gap-2 text-slate-400">
            <Activity size={16} /> Global Transaction Logs
          </h3>
          
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-white/5 text-[10px] text-slate-500 uppercase font-black">
                  <th className="pb-4">Action</th>
                  <th className="pb-4">Receiver</th>
                  <th className="pb-4">Amount</th>
                  <th className="pb-4 text-right">Reversal</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {recentTransactions.map(tx => (
                  <tr key={tx.id} className="group hover:bg-white/[0.02]">
                    <td className="py-4">
                      <p className="text-xs font-black uppercase italic text-white">{tx.actionLabel}</p>
                      <p className="text-[9px] text-slate-500 font-mono">{tx.id.substring(0,8)}...</p>
                    </td>
                    <td className="py-4 text-[10px] font-mono text-slate-400">{tx.receiverId?.substring(0,10)}...</td>
                    <td className={`py-4 font-black ${tx.senderId === "SYSTEM_TOPUP" ? 'text-amber-500' : 'text-emerald-500'}`}>
                      +{tx.pointsChanged}
                    </td>
                    <td className="py-4 text-right">
                      <button 
                        onClick={() => handleReversal(tx)}
                        className="p-2 bg-red-500/10 text-red-500 rounded-lg hover:bg-red-500 hover:text-white transition-all shadow-sm"
                      >
                        <RotateCcw size={14} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BalanceControlPanel;