import React from 'react';
import { Users, CreditCard, Activity, AlertCircle } from 'lucide-react';

const StatsCard = ({ icon, label, value, color }) => {
  const colors = {
    blue: 'bg-blue-600/20 text-blue-500',
    green: 'bg-emerald-600/20 text-emerald-500',
    yellow: 'bg-amber-600/20 text-amber-500',
    purple: 'bg-purple-600/20 text-purple-500',
  };

  return (
    <div className="bg-slate-900 border border-white/5 p-8 rounded-[32px] shadow-xl hover:border-white/10 transition-all">
      <div className={`w-12 h-12 rounded-2xl flex items-center justify-center mb-6 ${colors[color]}`}>
        {icon}
      </div>
      <p className="text-slate-500 text-[10px] font-black uppercase tracking-[0.2em] mb-1">{label}</p>
      <p className="text-4xl font-black text-white tracking-tighter italic">{value}</p>
    </div>
  );
};

const AdminStats = ({ stats }) => {
  const convRate = stats.totalUsers > 0 ? ((stats.premiumUsers / stats.totalUsers) * 100).toFixed(1) : 0;
  
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
      <StatsCard icon={<Users/>} label="Total Users" value={stats.totalUsers} color="blue" />
      <StatsCard icon={<CreditCard/>} label="Total Trans." value={stats.totalTrans} color="purple" />
      <StatsCard icon={<Activity/>} label="Conv. Rate" value={`${convRate}%`} color="green" />
      <StatsCard icon={<AlertCircle/>} label="Premium" value={stats.premiumUsers} color="yellow" />
    </div>
  );
};

export default AdminStats;