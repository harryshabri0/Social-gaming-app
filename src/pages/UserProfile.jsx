import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import { useUserProfile, useTransactions, useSentFriendRequests } from '../hooks/useSubscriptions';
import { useAuth } from '../context/AuthContext';
import { sendFriendRequest } from '../lib/database';
import { 
  ArrowLeft, 
  Zap, 
  ShieldCheck, 
  Trophy, 
  Users, 
  Star,
  Gamepad2,
  Calendar,
  UserPlus,
  UserCheck,
  Clock,
  Loader2
} from 'lucide-react';
import AwardPointsModal from '../components/social/AwardPointsModal';
import { toast } from 'react-hot-toast';

const UserProfile = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { user: currentUser } = useAuth();
  
  const targetUser = useUserProfile(id);
  const myProfile = useUserProfile(currentUser?.uid);
  const sentRequests = useSentFriendRequests(currentUser?.uid);
  const history = useTransactions(id);
  
  const [showAwardModal, setShowAwardModal] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);

  const isFriend = myProfile?.friends?.includes(id);
  const isPending = sentRequests.includes(id);
  const isMe = id === currentUser.uid;

  useEffect(() => {
    if (searchParams.get('award') === 'true') {
      setShowAwardModal(true);
    }
  }, [searchParams]);

  const handleAddFriend = async () => {
    if (isMe || isFriend || isPending) return;
    
    setIsProcessing(true);
    try {
      const res = await sendFriendRequest(currentUser.uid, currentUser.displayName, id);
      if (res.success) {
        toast.success(`Permintaan dikirim ke ${targetUser.displayName}`);
      }
    } catch (err) {
      toast.error("Gagal mengirim permintaan.");
    } finally {
      setIsProcessing(false);
    }
  };

  if (!targetUser) return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center text-slate-500 italic">
      <div className="flex flex-col items-center gap-4">
        <Loader2 className="animate-spin text-blue-600" size={32} />
        <p className="text-xs font-black uppercase tracking-widest">Loading gamer profile...</p>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 pb-20">
      <div className="relative h-64 w-full bg-linear-to-b from-blue-600/20 to-slate-950">
        <div className="absolute top-6 left-6 z-10">
          <button 
            onClick={() => navigate(-1)}
            className="p-3 bg-slate-900/50 backdrop-blur-md rounded-2xl border border-white/10 hover:bg-slate-800 transition-all active:scale-90"
          >
            <ArrowLeft size={20} />
          </button>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-6 -mt-32 relative z-20">
        <div className="bg-slate-900 border border-white/5 rounded-[40px] p-8 shadow-2xl">
          <div className="flex flex-col md:flex-row items-center md:items-end gap-6 -mt-20 md:-mt-24 mb-8">
            
            {/* AVATAR DENGAN LOGIKA FOTO PROFIL */}
            <div className="relative">
              <div className="w-32 h-32 md:w-40 md:h-40 bg-blue-600 rounded-[32px] flex items-center justify-center text-white text-5xl font-black border-8 border-slate-900 shadow-xl overflow-hidden">
                {targetUser.photoURL ? (
                  <img 
                    src={targetUser.photoURL} 
                    alt={targetUser.displayName} 
                    className="w-full h-full object-cover" 
                  />
                ) : (
                  targetUser.displayName[0].toUpperCase()
                )}
              </div>
              <div className="absolute -bottom-2 -right-2 p-3 bg-amber-500 rounded-2xl border-4 border-slate-900 shadow-lg">
                <Trophy size={20} className="text-white" fill="currentColor" />
              </div>
            </div>

            <div className="text-center md:text-left flex-1">
              <div className="flex flex-wrap items-center justify-center md:justify-start gap-3 mb-2">
                <h1 className="text-3xl font-black italic tracking-tighter text-white uppercase">
                  {targetUser.displayName}
                </h1>
                <span className="px-3 py-1 bg-blue-600/20 border border-blue-500/30 rounded-full text-[10px] font-black uppercase text-blue-400 tracking-widest">
                  {targetUser.membershipTier || 'Free'}
                </span>
              </div>
              <p className="text-slate-500 font-mono text-xs tracking-widest uppercase">{targetUser.manCardId}</p>
            </div>

            {!isMe && (
              <div className="flex flex-wrap gap-3 justify-center">
                <button 
                  disabled={isProcessing || isPending || isFriend}
                  onClick={handleAddFriend}
                  className={`flex items-center gap-2 px-6 py-4 rounded-2xl font-black uppercase tracking-widest text-[10px] transition-all active:scale-95 shadow-lg border ${
                    isFriend 
                    ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20 cursor-default' 
                    : isPending 
                    ? 'bg-amber-500/10 text-amber-500 border-amber-500/20 cursor-default'
                    : 'bg-white/5 text-white border-white/10 hover:bg-white/10'
                  }`}
                >
                  {isProcessing ? (
                    <Loader2 className="animate-spin" size={16} />
                  ) : isFriend ? (
                    <><UserCheck size={16} /> Friends</>
                  ) : isPending ? (
                    <><Clock size={16} className="animate-pulse" /> Pending</>
                  ) : (
                    <><UserPlus size={16} /> Add Friend</>
                  )}
                </button>

                <button 
                  onClick={() => setShowAwardModal(true)}
                  className="flex items-center gap-2 px-6 py-4 bg-blue-600 hover:bg-blue-500 rounded-2xl text-white font-black uppercase tracking-widest text-[10px] transition-all active:scale-95 shadow-xl shadow-blue-600/20"
                >
                  <Star size={16} fill="currentColor" /> Give Respect
                </button>
              </div>
            )}
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-10">
            {[
              { label: 'Respect Poin', value: targetUser.points || 0, icon: <Zap size={16} className="text-amber-400" fill="currentColor"/> },
              { label: 'Friends', value: targetUser.friends?.length || 0, icon: <Users size={16} className="text-blue-400"/> },
              { label: 'Membership', value: targetUser.membershipTier?.toUpperCase(), icon: <ShieldCheck size={16} className="text-emerald-400"/> },
              { label: 'Activity', value: history.length, icon: <Gamepad2 size={16} className="text-purple-400"/> },
            ].map((stat, i) => (
              <div key={i} className="bg-white/5 border border-white/5 p-5 rounded-3xl group hover:border-blue-500/30 transition-all">
                <div className="flex items-center gap-2 mb-2">
                  {stat.icon}
                  <span className="text-[10px] font-black uppercase tracking-widest text-slate-500">{stat.label}</span>
                </div>
                <p className="text-xl font-black text-white group-hover:text-blue-400 transition-colors">{stat.value}</p>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-10 border-t border-white/5 pt-10">
            <div className="space-y-6">
              <h3 className="font-black italic text-white uppercase tracking-tight flex items-center gap-2">
                <ShieldCheck size={18} className="text-blue-500" /> Gamer Identity
              </h3>
              <div className="bg-white/5 rounded-3xl p-6 border border-white/5 space-y-4">
                <div>
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Bio</label>
                  <p className="text-slate-300 text-sm leading-relaxed mt-1 italic">
                    {targetUser.bio || "This gamer is busy carrying the team. No bio set yet."}
                  </p>
                </div>
                <div>
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Account Status</label>
                  <div className="flex items-center gap-2 mt-2 text-slate-300">
                    <Calendar size={14} className="text-blue-500" />
                    <span className="text-xs font-bold uppercase tracking-tighter">Verified Player</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-6">
              <h3 className="font-black italic text-white uppercase tracking-tight flex items-center gap-2">
                <Gamepad2 size={18} className="text-blue-500" /> Recent Respect
              </h3>
              <div className="space-y-3">
                {history.length > 0 ? (
                  history.slice(0, 5).map((tx) => (
                    <div key={tx.id} className="bg-white/5 border border-white/5 p-4 rounded-2xl flex justify-between items-center group hover:bg-white/10 transition-all">
                      <span className="text-xs font-bold text-slate-400 italic">{tx.actionLabel}</span>
                      <div className="flex items-center gap-1">
                        <Zap size={12} className="text-amber-500" fill="currentColor" />
                        <span className="text-xs font-black text-amber-500">+{tx.pointsChanged}</span>
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-xs text-slate-600 italic p-4 border border-dashed border-white/5 rounded-2xl text-center">
                    No recent activity found.
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {showAwardModal && (
        <AwardPointsModal 
          targetUser={targetUser} 
          onClose={() => {
            setShowAwardModal(false);
            navigate(`/user/${id}`, { replace: true });
          }} 
        />
      )}
    </div>
  );
};

export default UserProfile;