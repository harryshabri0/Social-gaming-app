import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useUserProfile } from '../../hooks/useSubscriptions';
// Tambahkan topUpPoints ke import
import { transferPoints, topUpPoints } from '../../lib/database';
import { toast } from 'react-hot-toast';
import { 
  X, 
  Zap, 
  ChevronRight, 
  ArrowLeft, 
  SendHorizontal,
  Loader2,
  AlertCircle,
  PlusCircle,
  CreditCard
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const AwardPointsModal = ({ targetUser, onClose }) => {
  const { user } = useAuth();
  const myProfile = useUserProfile(user?.uid);
  
  // State Navigasi: 1: Selection, 2: Confirmation, 3: Direct TopUp
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [selectedAction, setSelectedAction] = useState(null);

  const pointOptions = [
    { label: "Good Teammate", points: 10, icon: "🤝" },
    { label: "MVP Performance", points: 50, icon: "🏆" },
    { label: "Friendly Rival", points: 20, icon: "⚔️" },
    { label: "Helpful Guide", points: 30, icon: "💡" },
  ];

  const currentBalance = myProfile?.points || 0;
  const isInsufficient = selectedAction ? currentBalance < selectedAction.points : false;

  const handleConfirmTransfer = async () => {
    if (isInsufficient) return;
    setLoading(true);
    try {
      const result = await transferPoints(
        user.uid, 
        user.displayName || "Gamer",
        targetUser.uid, 
        selectedAction.label, 
        selectedAction.points
      );

      if (result.success) {
        toast.success(`Berhasil mengirim poin ke ${targetUser.displayName}!`);
        onClose();
      } else {
        throw new Error(result.error);
      }
    } catch (err) {
      toast.error(err.message || "Gagal mengirim poin.");
      setStep(1);
    } finally {
      setLoading(false);
    }
  };

  const handleQuickTopUp = async (amount) => {
    setLoading(true);
    try {
      const res = await topUpPoints(user.uid, amount);
      if (res.success) {
        toast.success(`Top-up ${amount} poin berhasil!`);
        setStep(2); // Kembali ke konfirmasi setelah saldo bertambah
      }
    } catch (err) {
      toast.error("Gagal melakukan top-up.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        className="relative w-full max-w-md overflow-hidden rounded-[32px] bg-slate-900 border border-white/10 shadow-2xl"
      >
        {/* Header Modal */}
        <div className="flex items-center justify-between p-6 border-b border-white/5">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-600/20 rounded-xl">
              <Zap size={18} className="text-blue-500" fill="currentColor" />
            </div>
            <h3 className="font-black italic text-white uppercase tracking-tighter">
              {step === 3 ? "Quick Refill" : "Give Respect"}
            </h3>
          </div>
          <button onClick={onClose} className="text-slate-500 hover:text-white transition-colors">
            <X size={24} />
          </button>
        </div>

        <div className="p-6">
          <AnimatePresence mode="wait">
            {step === 1 ? (
              /* STEP 1: PILIH AKSI */
              <motion.div key="step1" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }} className="space-y-4">
                <div className="flex justify-between items-center mb-2">
                  <p className="text-sm text-slate-400 font-medium italic">Pilih alasan respek:</p>
                  <span className="text-[10px] font-black uppercase tracking-widest text-slate-500">
                    My Balance: <span className="text-white">{currentBalance}</span>
                  </span>
                </div>
                <div className="grid grid-cols-1 gap-3">
                  {pointOptions.map((opt) => (
                    <button
                      key={opt.label}
                      onClick={() => { setSelectedAction(opt); setStep(2); }}
                      className="group flex items-center justify-between p-4 rounded-2xl bg-white/5 border border-white/5 hover:border-blue-500/50 hover:bg-blue-600/5 transition-all active:scale-[0.98]"
                    >
                      <div className="flex items-center gap-3">
                        <span className="text-2xl">{opt.icon}</span>
                        <div className="text-left">
                          <p className="font-bold text-white group-hover:text-blue-400 transition-colors">{opt.label}</p>
                          <p className="text-[10px] uppercase tracking-widest text-slate-500 font-black">{opt.points} Points</p>
                        </div>
                      </div>
                      <ChevronRight size={18} className="text-slate-600 group-hover:text-blue-500 transition-all" />
                    </button>
                  ))}
                </div>
              </motion.div>
            ) : step === 2 ? (
              /* STEP 2: KONFIRMASI / INSUFFICIENT ALERT */
              <motion.div key="step2" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-6">
                <div className="p-5 rounded-[24px] bg-white/5 border border-white/5 space-y-3">
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-slate-500 font-medium italic">Receiver</span>
                    <span className="text-white font-black">{targetUser.displayName}</span>
                  </div>
                  <div className="flex justify-between items-center text-sm border-t border-white/5 pt-3">
                    <span className="text-slate-500 font-medium italic">Amount</span>
                    <div className="flex items-center gap-1">
                      <Zap size={14} className="text-amber-400" fill="currentColor" />
                      <span className={`font-black text-lg ${isInsufficient ? 'text-red-500' : 'text-amber-400'}`}>
                        {selectedAction.points}
                      </span>
                    </div>
                  </div>
                </div>

                {isInsufficient && (
                  <div className="flex items-start gap-3 p-4 bg-red-500/10 border border-red-500/20 rounded-2xl text-red-500 text-xs font-bold leading-relaxed">
                    <AlertCircle size={20} className="shrink-0" />
                    <span>Saldo tidak cukup. Kamu butuh {selectedAction.points - currentBalance} poin lagi.</span>
                  </div>
                )}

                <div className="grid grid-cols-1 gap-3 pt-2">
                  {isInsufficient ? (
                    <button
                      disabled={loading}
                      onClick={() => setStep(3)}
                      className="w-full py-4 bg-amber-500 text-slate-900 rounded-2xl font-black uppercase tracking-widest text-xs flex items-center justify-center gap-2 shadow-lg shadow-amber-500/20 active:scale-95 transition-all"
                    >
                      <PlusCircle size={18} /> Top Up Now
                    </button>
                  ) : (
                    <button
                      disabled={loading}
                      onClick={handleConfirmTransfer}
                      className="w-full py-4 bg-blue-600 text-white rounded-2xl font-black uppercase tracking-widest text-xs flex items-center justify-center gap-2 shadow-lg shadow-blue-600/20 active:scale-95 transition-all"
                    >
                      {loading ? <Loader2 className="animate-spin" size={18} /> : <><SendHorizontal size={18} /> Confirm Respect</>}
                    </button>
                  )}
                  <button onClick={() => setStep(1)} className="w-full py-2 text-[10px] font-black uppercase tracking-[0.2em] text-slate-600 hover:text-white transition-colors">
                    Back to Selection
                  </button>
                </div>
              </motion.div>
            ) : (
              /* STEP 3: QUICK TOP UP OPTIONS */
              <motion.div key="step3" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} className="space-y-6">
                <p className="text-center text-xs text-slate-400 italic font-medium">Pilih nominal isi ulang cepat:</p>
                <div className="grid grid-cols-2 gap-4">
                  {[100, 500].map((amt) => (
                    <button
                      key={amt}
                      disabled={loading}
                      onClick={() => handleQuickTopUp(amt)}
                      className="p-6 rounded-[24px] bg-white/5 border border-white/5 hover:border-amber-500/50 hover:bg-amber-500/5 group transition-all active:scale-95 disabled:opacity-50"
                    >
                      <p className="text-2xl font-black text-white group-hover:text-amber-500 transition-colors">{amt}</p>
                      <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Points</p>
                    </button>
                  ))}
                </div>
                <div className="flex items-center gap-3 p-4 bg-slate-800/50 rounded-2xl border border-white/5 opacity-50">
                  <CreditCard size={18} className="text-slate-500" />
                  <p className="text-[9px] font-black uppercase tracking-tighter text-slate-500">Simulation Mode Active</p>
                </div>
                <button onClick={() => setStep(2)} className="w-full py-2 text-[10px] font-black uppercase tracking-[0.2em] text-slate-600 hover:text-white transition-colors">
                   Cancel & Go Back
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </div>
  );
};

export default AwardPointsModal;