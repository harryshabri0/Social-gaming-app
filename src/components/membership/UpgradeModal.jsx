import React from 'react';
import { X, Check, Shield, Crown } from 'lucide-react';
import { doc, updateDoc } from 'firebase/firestore';
import { db } from '../../lib/firebase';

const UpgradeModal = ({ uid, onClose }) => {
  const handleUpgrade = async (tier) => {
    const userRef = doc(db, "users", uid);
    await updateDoc(userRef, { membershipTier: tier });
    alert(`Success! You are now a ${tier} member.`);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/90 backdrop-blur-md">
      <div className="bg-slate-900 w-full max-w-2xl rounded-[40px] border border-slate-800 p-8 relative overflow-hidden">
        <button onClick={onClose} className="absolute right-6 top-6 text-slate-500 hover:text-white"><X /></button>
        
        <div className="text-center mb-10">
          <h2 className="text-3xl font-black text-white italic tracking-tighter">UPGRADE STATUS</h2>
          <p className="text-slate-400">Unlock your true potential in the Man Card community</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* ANNUAL PLAN */}
          <div className="bg-slate-800/50 p-6 rounded-[32px] border border-blue-500/20 flex flex-col">
            <Shield className="text-blue-400 mb-4" size={32} />
            <h3 className="text-xl font-bold text-white mb-1">Annual Pass</h3>
            <p className="text-2xl font-black text-blue-400 mb-4">$9.99<span className="text-xs text-slate-500 font-normal">/year</span></p>
            <ul className="space-y-3 mb-8 flex-1 text-sm text-slate-300">
              <li className="flex items-center gap-2"><Check size={16} className="text-blue-500"/> Full Action History</li>
              <li className="flex items-center gap-2"><Check size={16} className="text-blue-500"/> No Advertisements</li>
              <li className="flex items-center gap-2"><Check size={16} className="text-blue-500"/> Blue Premium Badge</li>
            </ul>
            <button onClick={() => handleUpgrade('annual')} className="w-full bg-blue-600 hover:bg-blue-500 py-4 rounded-2xl font-bold transition-all active:scale-95">Choose Annual</button>
          </div>

          {/* LIFETIME PLAN */}
          <div className="bg-linear-to-b from-yellow-500/10 to-slate-800/50 p-6 rounded-[32px] border border-yellow-500/20 flex flex-col relative">
            <div className="absolute top-4 right-4 bg-yellow-500 text-slate-900 text-[8px] font-black px-2 py-1 rounded-md uppercase">Best Value</div>
            <Crown className="text-yellow-500 mb-4" size={32} />
            <h3 className="text-xl font-bold text-white mb-1">Lifetime King</h3>
            <p className="text-2xl font-black text-yellow-500 mb-4">$29.99<span className="text-xs text-slate-500 font-normal">/once</span></p>
            <ul className="space-y-3 mb-8 flex-1 text-sm text-slate-300">
              <li className="flex items-center gap-2"><Check size={16} className="text-yellow-500"/> Everything in Annual</li>
              <li className="flex items-center gap-2"><Check size={16} className="text-yellow-500"/> Gold Premium Badge</li>
              <li className="flex items-center gap-2"><Check size={16} className="text-yellow-500"/> Priority Rankings</li>
            </ul>
            <button onClick={() => handleUpgrade('lifetime')} className="w-full bg-yellow-500 hover:bg-yellow-400 text-slate-900 py-4 rounded-2xl font-bold transition-all active:scale-95 shadow-[0_0_20px_rgba(234,179,8,0.2)]">Go Lifetime</button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UpgradeModal;