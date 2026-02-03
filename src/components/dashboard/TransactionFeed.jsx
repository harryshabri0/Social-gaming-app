import React from 'react';
import { useTransactions, useUserProfile } from '../../hooks/useSubscriptions';
import { useAuth } from '../../context/AuthContext';
import { Activity, Lock, ArrowUpRight, ArrowDownLeft, Zap } from 'lucide-react';

const TransactionFeed = () => {
  const { user } = useAuth();
  const profile = useUserProfile(user?.uid);
  
  // PERBAIKAN: Mengirim objek user utuh untuk sinkronisasi role/izin
  const allTransactions = useTransactions(user);

  // LOGIC FEATURE GATING
  const isFree = profile?.membershipTier === 'free';
  const displayedTransactions = isFree ? allTransactions.slice(0, 3) : allTransactions;

  return (
    <div className="mt-8">
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-slate-400 text-sm font-bold flex items-center gap-2 uppercase tracking-widest">
          <Activity size={16} /> Activity Log
        </h3>
        {isFree && (
          <span className="text-[10px] text-amber-500 bg-amber-500/10 px-2 py-0.5 rounded font-black uppercase tracking-tighter">
            Limited View
          </span>
        )}
      </div>

      <div className="space-y-3">
        {displayedTransactions.map((tx) => {
          // LOGIKA PENENTUAN ARAH TRANSAKSI
          // Jika senderId adalah UID Harry, maka poin berkurang (Outgoing)
          const isOutgoing = tx.senderId === user?.uid && tx.senderId !== "SYSTEM_TOPUP";
          const isTopUp = tx.senderId === "SYSTEM_TOPUP";

          return (
            <div 
              key={tx.id} 
              className="bg-slate-900/50 border border-white/5 p-4 rounded-[24px] flex justify-between items-center group hover:bg-slate-900 transition-all border-l-4 border-l-transparent hover:border-l-blue-600"
            >
              <div className="flex items-center gap-4">
                {/* Ikon Dinamis Berdasarkan Tipe Transaksi */}
                <div className={`p-2 rounded-xl ${
                  isTopUp ? 'bg-amber-500/10 text-amber-500' : 
                  isOutgoing ? 'bg-red-500/10 text-red-500' : 'bg-emerald-500/10 text-emerald-500'
                }`}>
                  {isTopUp ? <Zap size={16} fill="currentColor" /> : 
                   isOutgoing ? <ArrowUpRight size={16} /> : <ArrowDownLeft size={16} />}
                </div>

                <div>
                  <div className="text-white text-sm font-black italic uppercase tracking-tight">
                    {tx.actionLabel}
                  </div>
                  <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest mt-0.5">
                    {isTopUp ? "System Refill" : isOutgoing ? `Sent Respect` : `Received Respect`}
                  </p>
                </div>
              </div>

              {/* TAMPILAN POIN DINAMIS */}
              <div className={`font-black italic text-lg tracking-tighter ${
                isOutgoing ? 'text-red-500' : 'text-emerald-500'
              }`}>
                {isOutgoing ? '-' : '+'}{tx.pointsChanged}
              </div>
            </div>
          );
        })}

        {/* EMPTY STATE */}
        {allTransactions.length === 0 && (
          <div className="text-center py-10 border border-dashed border-white/5 rounded-[32px]">
            <p className="text-slate-600 text-xs font-bold uppercase tracking-widest">No Activity Yet</p>
          </div>
        )}

        {/* UPGRADE PROMPT UNTUK USER FREE */}
        {isFree && allTransactions.length > 3 && (
          <div className="mt-6 space-y-4">
            <div className="bg-slate-900/30 p-8 rounded-[32px] border border-white/5 flex flex-col items-center text-center relative overflow-hidden group">
              <div className="absolute -bottom-10 -right-10 w-24 h-24 bg-blue-600/10 rounded-full blur-2xl group-hover:bg-blue-600/20 transition-all" />
              
              <Lock className="text-slate-700 mb-3" size={20} />
              <p className="text-slate-400 text-[11px] mb-4 font-medium leading-relaxed max-w-[200px]">
                Upgrade to <span className="text-white font-bold">Premium Tier</span> to unlock your full transaction history.
              </p>
              <button className="bg-white/5 hover:bg-white/10 border border-white/10 text-white text-[10px] font-black uppercase tracking-[0.2em] px-6 py-3 rounded-xl transition-all active:scale-95">
                View Upgrade Options
              </button>
            </div>
            
            <div className="bg-linear-to-r from-slate-900 to-slate-800 p-6 rounded-[24px] border border-dashed border-white/5 flex items-center justify-center opacity-50">
              <p className="text-slate-600 text-[9px] font-black uppercase tracking-[0.4em]">Sponsored Content</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default TransactionFeed;