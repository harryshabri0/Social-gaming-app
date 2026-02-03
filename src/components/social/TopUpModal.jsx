import React, { useState } from 'react';
import { Zap, X, CreditCard, Loader2 } from 'lucide-react';
import { topUpPoints } from '../../lib/database';
import { toast } from 'react-hot-toast';

const TopUpModal = ({ uid, onClose }) => {
  const [loading, setLoading] = useState(false);
  const amounts = [100, 500, 1000, 5000];

  const handleTopUp = async (amount) => {
    setLoading(true);
    const res = await topUpPoints(uid, amount);
    if (res.success) {
      toast.success(`Berhasil top-up ${amount} Poin!`);
      onClose();
    } else {
      toast.error("Gagal melakukan top-up.");
    }
    setLoading(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-slate-950/80 backdrop-blur-sm">
      <div className="bg-slate-900 border border-white/10 w-full max-w-md rounded-[40px] p-8 shadow-2xl relative overflow-hidden">
        {/* Dekorasi Background */}
        <div className="absolute -top-24 -right-24 w-48 h-48 bg-amber-500/10 rounded-full blur-3xl" />
        
        <div className="flex justify-between items-center mb-8 relative z-10">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-amber-500/20 rounded-xl text-amber-500">
              <Zap size={20} fill="currentColor" />
            </div>
            <h3 className="text-xl font-black text-white uppercase italic tracking-tighter">Refill Respect</h3>
          </div>
          <button onClick={onClose} className="text-slate-500 hover:text-white transition-colors">
            <X size={24} />
          </button>
        </div>

        <p className="text-xs text-slate-400 mb-6 font-medium leading-relaxed">
          Pilih jumlah poin yang ingin kamu tambahkan ke saldo ManCard milikmu.
        </p>

        <div className="grid grid-cols-2 gap-4 mb-8">
          {amounts.map((amt) => (
            <button
              key={amt}
              disabled={loading}
              onClick={() => handleTopUp(amt)}
              className="bg-white/5 border border-white/5 hover:border-amber-500/50 p-6 rounded-3xl group transition-all active:scale-95"
            >
              <div className="flex flex-col items-center gap-2">
                <span className="text-2xl font-black text-white group-hover:text-amber-500 transition-colors">{amt}</span>
                <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Points</span>
              </div>
            </button>
          ))}
        </div>

        <div className="bg-white/5 p-4 rounded-2xl flex items-center gap-3 border border-white/5">
          <CreditCard className="text-slate-500" size={18} />
          <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest leading-tight">
            Metode pembayaran simulasi aktif (Sandbox Mode)
          </p>
        </div>
      </div>
    </div>
  );
};

export default TopUpModal;