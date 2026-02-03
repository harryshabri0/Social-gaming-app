import React from 'react';
import { Shield, Crown, Zap } from 'lucide-react';

const MembershipBadge = ({ tier, showText = true }) => {
  const tiers = {
    free: {
      label: 'Free User',
      icon: <Zap size={14} />,
      style: 'bg-slate-800 text-slate-400 border-slate-700',
    },
    annual: {
      label: 'Annual',
      icon: <Shield size={14} />,
      style: 'bg-blue-500/10 text-blue-400 border-blue-500/30 shadow-[0_0_10px_rgba(59,130,246,0.2)]',
    },
    lifetime: {
      label: 'Lifetime',
      icon: <Crown size={14} />,
      style: 'bg-yellow-500/10 text-yellow-500 border-yellow-500/30 shadow-[0_0_15px_rgba(234,179,8,0.3)]',
    },
  };

  const config = tiers[tier] || tiers.free;

  return (
    <div className={`flex items-center gap-1.5 px-3 py-1 rounded-full border text-[10px] font-black uppercase tracking-wider ${config.style}`}>
      {config.icon}
      {showText && config.label}
    </div>
  );
};

export default MembershipBadge;