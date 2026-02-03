import React, { useState, useEffect } from 'react';
import { db } from '../../lib/firebase';
import { collection, query, orderBy, limit, onSnapshot, deleteDoc, doc } from 'firebase/firestore';
import { Trash2, Loader2, AlertCircle, Activity } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const AdminModerationTable = () => {
  const [recentTrans, setRecentTrans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const q = query(collection(db, "transactions"), orderBy("timestamp", "desc"), limit(15));
    const unsub = onSnapshot(q, (snap) => {
      setRecentTrans(snap.docs.map(d => ({ id: d.id, ...d.data() })));
      setLoading(false);
      setError(null);
    }, (err) => {
      console.error("Moderation Feed Error:", err);
      setError(err.message);
      setLoading(false);
    });
    return unsub;
  }, []);

  const deleteTransaction = async (id) => {
    if (window.confirm("Hapus transaksi ini?")) {
      try {
        await deleteDoc(doc(db, "transactions", id));
      } catch (err) {
        console.error("Delete Error:", err);
        alert("Gagal menghapus transaksi");
      }
    }
  };

  // Format points display - Top-Up is positive, others are negative (deducted from sender)
  const formatPoints = (points, actionLabel) => {
    if (points === undefined || points === null) return '0';
    const isTopUp = actionLabel?.toLowerCase().includes('top') || actionLabel?.toLowerCase().includes('topup');
    return isTopUp ? `+${points}` : `-${points}`;
  };

  // Check if action is a top-up
  const isTopUpAction = (actionLabel) => {
    return actionLabel?.toLowerCase().includes('top') || actionLabel?.toLowerCase().includes('topup');
  };

  // Format timestamp
  const formatTime = (timestamp) => {
    if (!timestamp) return '-';
    const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
    return date.toLocaleString('id-ID', {
      day: '2-digit',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="bg-slate-900 border border-white/5 rounded-[40px] shadow-2xl overflow-hidden">
      <div className="p-8 border-b border-white/5 bg-white/2 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className={`w-2 h-2 rounded-full ${error ? 'bg-red-500' : 'bg-emerald-500 animate-pulse'}`} />
          <h2 className="font-bold text-white text-lg">Live Moderation Feed</h2>
        </div>
        <span className="text-[10px] text-slate-500 font-mono">{recentTrans.length} transaksi</span>
      </div>

      {/* Loading State */}
      {loading && (
        <div className="flex items-center justify-center py-16">
          <Loader2 className="w-8 h-8 text-blue-500 animate-spin" />
        </div>
      )}

      {/* Error State */}
      {error && !loading && (
        <div className="flex flex-col items-center justify-center py-16 text-center px-4">
          <AlertCircle className="w-10 h-10 text-red-500 mb-3" />
          <p className="text-sm text-red-400 font-semibold">Gagal memuat data moderasi</p>
          <p className="text-xs text-slate-500 mt-1">{error}</p>
        </div>
      )}

      {/* Empty State */}
      {!loading && !error && recentTrans.length === 0 && (
        <div className="flex flex-col items-center justify-center py-16 text-center px-4">
          <Activity className="w-10 h-10 text-slate-600 mb-3" />
          <p className="text-sm text-slate-500 font-semibold">Belum ada transaksi</p>
          <p className="text-xs text-slate-600 mt-1">Data transaksi akan muncul di sini secara real-time</p>
        </div>
      )}

      {/* Table */}
      {!loading && !error && recentTrans.length > 0 && (
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-slate-800/30 text-slate-500 text-[10px] uppercase tracking-[0.2em] font-black">
                <th className="p-6">User IDs</th>
                <th className="p-6">Action</th>
                <th className="p-6 text-center">Value</th>
                <th className="p-6">Time</th>
                <th className="p-6 text-right">Control</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              <AnimatePresence mode="popLayout">
                {recentTrans.map(tx => (
                  <motion.tr
                    key={tx.id}
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    className="hover:bg-white/2 transition-colors"
                  >
                    <td className="p-6">
                      <p className="text-xs font-mono text-slate-300">S: {tx.senderId?.substring(0, 8) || 'SYSTEM'}...</p>
                      <p className="text-xs font-mono text-slate-500">R: {tx.receiverId?.substring(0, 8) || '???'}...</p>
                    </td>
                    <td className="p-6 font-bold text-white text-sm uppercase">{tx.actionLabel || 'Unknown'}</td>
                    <td className="p-6 text-center">
                      <span className={`font-black text-lg ${isTopUpAction(tx.actionLabel) ? 'text-emerald-400' : 'text-red-400'}`}>
                        {formatPoints(tx.pointsChanged, tx.actionLabel)}
                      </span>
                    </td>
                    <td className="p-6 text-xs text-slate-500 font-mono">{formatTime(tx.timestamp)}</td>
                    <td className="p-6 text-right">
                      <button
                        onClick={() => deleteTransaction(tx.id)}
                        className="p-3 bg-slate-800 text-slate-500 hover:bg-red-500 hover:text-white rounded-2xl transition-all"
                      >
                        <Trash2 size={18} />
                      </button>
                    </td>
                  </motion.tr>
                ))}
              </AnimatePresence>
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default AdminModerationTable;