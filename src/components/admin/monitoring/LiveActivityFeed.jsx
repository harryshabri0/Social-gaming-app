import React, { useState, useEffect } from 'react';
import { db } from '../../../lib/firebase';
import { collection, query, orderBy, limit, onSnapshot } from 'firebase/firestore';
import { motion, AnimatePresence } from 'framer-motion';
import { Zap, Loader2, AlertCircle } from 'lucide-react';

const LiveActivityFeed = () => {
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const q = query(collection(db, "transactions"), orderBy("timestamp", "desc"), limit(8));
    const unsub = onSnapshot(q, (snap) => {
      setActivities(snap.docs.map(doc => ({ id: doc.id, ...doc.data() })));
      setLoading(false);
      setError(null);
    }, (err) => {
      console.error("Live Activity Error:", err);
      setError(err.message);
      setLoading(false);
    });
    return unsub;
  }, []);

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

  return (
    <div className="bg-slate-900 border border-white/5 rounded-[32px] p-6 h-[400px] flex flex-col">
      <div className="flex items-center gap-2 mb-6">
        <div className={`w-2 h-2 rounded-full ${error ? 'bg-red-500' : 'bg-emerald-500 animate-pulse'}`} />
        <h3 className="text-sm font-black uppercase tracking-widest text-white">Live Activity</h3>
      </div>

      <div className="flex-1 overflow-y-auto space-y-3 pr-2 custom-scrollbar">
        {/* Loading State */}
        {loading && (
          <div className="flex items-center justify-center h-full">
            <Loader2 className="w-6 h-6 text-blue-500 animate-spin" />
          </div>
        )}

        {/* Error State */}
        {error && !loading && (
          <div className="flex flex-col items-center justify-center h-full text-center px-4">
            <AlertCircle className="w-8 h-8 text-red-500 mb-2" />
            <p className="text-xs text-red-400 font-semibold">Gagal memuat aktivitas</p>
            <p className="text-[10px] text-slate-500 mt-1">{error}</p>
          </div>
        )}

        {/* Empty State */}
        {!loading && !error && activities.length === 0 && (
          <div className="flex flex-col items-center justify-center h-full text-center px-4">
            <Zap className="w-8 h-8 text-slate-600 mb-2" />
            <p className="text-xs text-slate-500 font-semibold">Belum ada aktivitas</p>
            <p className="text-[10px] text-slate-600 mt-1">Transaksi terbaru akan muncul di sini</p>
          </div>
        )}

        {/* Activity List */}
        {!loading && !error && (
          <AnimatePresence mode="popLayout">
            {activities.map((act) => (
              <motion.div
                key={act.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="bg-white/5 border border-white/5 p-4 rounded-2xl flex items-center justify-between group hover:border-blue-500/30 transition-all"
              >
                <div className="flex items-center gap-3">
                  <div className={`p-2 rounded-lg ${isTopUpAction(act.actionLabel) ? 'bg-emerald-600/20 text-emerald-500' : 'bg-red-600/20 text-red-500'}`}>
                    <Zap size={14} fill="currentColor" />
                  </div>
                  <div>
                    <p className="text-[10px] font-black text-white uppercase italic">{act.actionLabel || 'Unknown Action'}</p>
                    <p className="text-[9px] text-slate-500 font-mono">
                      {act.senderId?.substring(0, 6) || '???'} → {act.receiverId?.substring(0, 6) || '???'}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className={`text-xs font-black ${isTopUpAction(act.actionLabel) ? 'text-emerald-400' : 'text-red-400'}`}>
                    {formatPoints(act.pointsChanged, act.actionLabel)}
                  </p>
                  <p className="text-[8px] text-slate-600 uppercase">Respect</p>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        )}
      </div>
    </div>
  );
};

export default LiveActivityFeed;