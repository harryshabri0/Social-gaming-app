import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useUserProfile } from '../../hooks/useSubscriptions'; // Pastikan path hook benar
import { ShieldCheck, Crown, Wallet, ArrowUpCircle, Shield } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import UpgradeModal from '../membership/UpgradeModal';

const ManCard = () => {
  const { user } = useAuth();
  const liveData = useUserProfile(user?.uid);
  const [showUpgrade, setShowUpgrade] = useState(false);

  if (!liveData) return null;

  const tier = liveData.membershipTier || 'free';

  // Konfigurasi Tema berdasarkan Tier
  const tierStyles = {
    free: {
      border: 'border-slate-800',
      glow: 'shadow-2xl',
      bg: 'from-slate-900 to-slate-800',
      accent: 'text-slate-500',
      badge: <ShieldCheck size={20} className="text-slate-600" />
    },
    annual: {
      border: 'border-blue-500/50',
      glow: 'shadow-[0_0_30px_rgba(59,130,246,0.2)]',
      bg: 'from-slate-900 via-blue-900/20 to-slate-900',
      accent: 'text-blue-400',
      badge: <ShieldCheck size={20} className="text-blue-400" />
    },
    lifetime: {
      border: 'border-amber-400/60',
      glow: 'shadow-[0_0_40px_rgba(251,191,36,0.25)]',
      bg: 'from-slate-900 via-amber-900/20 to-slate-900',
      accent: 'text-amber-400',
      badge: <Crown size={20} className="text-amber-400" />
    }
  };

  const style = tierStyles[tier];

  return (
    <>
      <motion.div 
        layout
        className={`relative overflow-hidden w-full max-w-md aspect-[1.58/1] rounded-[32px] p-8 border ${style.border} ${style.glow} bg-linear-to-br ${style.bg} transition-all duration-700`}
      >
        {/* Dekorasi Cahaya Statis */}
        <div className={`absolute -right-20 -top-20 w-64 h-64 rounded-full blur-[100px] opacity-20 ${tier === 'lifetime' ? 'bg-amber-500' : 'bg-blue-600'}`} />
        
        <div className="relative h-full flex flex-col justify-between">
          <div className="flex justify-between items-start">
            <div>
              <h2 className="text-slate-500 font-mono text-[10px] tracking-[0.4em] uppercase">Official Identity</h2>
              <div className="flex items-center gap-2 mt-1">
                <p className={`font-black text-2xl tracking-tighter italic text-white`}>
                  {liveData.displayName.toUpperCase()}
                </p>
                {style.badge}
              </div>
              
              {/* BADGE SIGNATURE HERO / GAMING ROLE (Step 2 Implementation) */}
              {liveData.signatureHero && (
                <div className={`mt-2 inline-flex items-center gap-2 px-3 py-1 rounded-xl bg-white/5 border border-white/10`}>
                  <Shield size={12} className={style.accent} />
                  <span className="text-[9px] font-black uppercase tracking-[0.2em] text-white/80">
                    {liveData.signatureHero}
                  </span>
                </div>
              )}
            </div>

            {/* Tombol Upgrade jika belum Lifetime */}
            {tier !== 'lifetime' && (
              <button 
                onClick={() => setShowUpgrade(true)}
                className="group flex items-center gap-2 bg-white/5 hover:bg-white/10 border border-white/10 px-3 py-1.5 rounded-xl transition-all active:scale-95"
              >
                <ArrowUpCircle size={14} className="text-blue-400 group-hover:animate-bounce" />
                <span className="text-[10px] font-bold text-white uppercase tracking-tighter">Upgrade</span>
              </button>
            )}
          </div>

          <div className="space-y-1">
            <p className="text-slate-500 font-mono text-[9px] tracking-widest">CARD NUMBER</p>
            <p className={`text-white text-3xl font-mono font-bold tracking-[0.2em] leading-none`}>
              {liveData.manCardId}
            </p>
          </div>

          <div className="flex justify-between items-end border-t border-white/5 pt-5">
            <div className="flex items-center gap-3">
              <div className={`p-2.5 rounded-2xl bg-white/5 border border-white/10`}>
                <Wallet className={style.accent} size={20} />
              </div>
              <div>
                <p className="text-slate-500 text-[9px] leading-none uppercase tracking-tighter">Points Balance</p>
                <p className="text-white font-black text-2xl leading-tight">
                  {(liveData.points || 0).toLocaleString()}
                </p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-slate-500 text-[9px] uppercase tracking-tighter">Status</p>
              <p className={`font-black uppercase text-sm italic ${style.accent}`}>{tier}</p>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Modal Upgrade */}
      <AnimatePresence>
        {showUpgrade && (
          <UpgradeModal 
            uid={user?.uid} 
            onClose={() => setShowUpgrade(false)} 
          />
        )}
      </AnimatePresence>
    </>
  );
};

export default ManCard;