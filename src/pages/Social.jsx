import React, { useState } from 'react';
import { collection, query, where, getDocs } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { useAuth } from '../context/AuthContext';
// Pastikan path import hook sudah benar (Subscriptions atau Subscription)
import { useUserProfile, useSentFriendRequests } from '../hooks/useSubscriptions'; 
import { sendFriendRequest, removeFriend } from '../lib/database';
import { 
  Search, 
  UserPlus, 
  UserMinus, 
  Star, 
  ArrowLeft, 
  Loader2, 
  Clock, 
  ChevronRight 
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import AwardPointsModal from '../components/social/AwardPointsModal';

const SocialPage = () => {
  const { user } = useAuth();
  const navigate = useNavigate(); // Hook untuk navigasi halaman
  
  const myProfile = useUserProfile(user?.uid);
  const sentRequests = useSentFriendRequests(user?.uid);
  
  const [searchTerm, setSearchTerm] = useState('');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [processingId, setProcessingId] = useState(null);
  const [selectedUser, setSelectedUser] = useState(null);

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!searchTerm.trim()) return;
    setLoading(true);

    try {
      const qCard = query(collection(db, "users"), where("manCardId", "==", searchTerm.toUpperCase()));
      const qEmail = query(collection(db, "users"), where("email", "==", searchTerm.toLowerCase()));
      
      const [snap1, snap2] = await Promise.all([getDocs(qCard), getDocs(qEmail)]);
      const combined = [...snap1.docs, ...snap2.docs].map(d => ({ id: d.id, ...d.data() }));
      
      const filtered = combined.filter((v, i, a) => 
        a.findIndex(t => t.id === v.id) === i && v.id !== user.uid
      );
      
      setResults(filtered);
      if (filtered.length === 0) toast.error("User tidak ditemukan.");
    } catch (err) {
      console.error(err);
      toast.error("Terjadi kesalahan saat mencari.");
    } finally {
      setLoading(false);
    }
  };

  const isFriend = (targetId) => myProfile?.friends?.includes(targetId);
  const isPending = (targetId) => sentRequests.includes(targetId);

  const handleAction = async (e, targetId, targetName) => {
    e.stopPropagation(); // Mencegah klik tombol memicu navigasi ke halaman profil
    setProcessingId(targetId);
    try {
      if (isFriend(targetId)) {
        await removeFriend(user.uid, targetId);
        toast.success(`Berhenti berteman dengan ${targetName}.`);
      } else if (!isPending(targetId)) {
        await sendFriendRequest(user.uid, user.displayName, targetId);
        toast.success(`Request dikirim ke ${targetName}!`);
      }
    } catch (err) {
      toast.error("Gagal memproses permintaan.");
    } finally {
      setProcessingId(null);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 p-4 lg:p-10">
      <div className="max-w-2xl mx-auto">
        
        {/* Header Navigation */}
        <div className="flex items-center gap-4 mb-8">
          <Link to="/dashboard" className="p-3 bg-slate-900 hover:bg-slate-800 rounded-2xl border border-white/5 transition-all">
            <ArrowLeft size={20} />
          </Link>
          <h1 className="text-2xl font-black italic text-white tracking-tighter uppercase">Find Gamers</h1>
        </div>

        {/* Search Bar */}
        <form onSubmit={handleSearch} className="relative mb-10">
          <input 
            type="text" 
            placeholder="Search by Email or MC-XXXXXXXXX"
            className="w-full bg-slate-900 border border-white/5 p-6 pl-14 rounded-[32px] outline-none focus:ring-2 focus:ring-blue-500 transition-all text-white placeholder:text-slate-600 shadow-xl"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          <Search className="absolute left-6 top-6 text-slate-500" />
          <button 
            type="submit" 
            disabled={loading}
            className="absolute right-3 top-3 bg-blue-600 hover:bg-blue-500 px-6 py-3 rounded-[24px] font-black uppercase tracking-widest text-xs transition-all active:scale-95 disabled:opacity-50 shadow-lg shadow-blue-600/20"
          >
            {loading ? <Loader2 className="animate-spin" size={16} /> : "Search"}
          </button>
        </form>

        {/* Search Results */}
        <div className="space-y-4">
          {results.map((res) => {
            const friendStatus = isFriend(res.id);
            const pendingStatus = isPending(res.id);

            return (
              <div 
                key={res.id} 
                onClick={() => navigate(`/user/${res.id}`)} // Klik kartu untuk buka profil
                className="bg-slate-900 border border-white/5 p-5 rounded-[32px] flex justify-between items-center group cursor-pointer hover:border-blue-500/30 transition-all active:scale-[0.98]"
              >
                <div className="flex items-center gap-4">
                  {/* Avatar dengan inisial */}
                  <div className="w-16 h-16 bg-blue-600/10 rounded-[24px] flex items-center justify-center text-blue-500 font-black text-2xl border border-blue-500/20 group-hover:bg-blue-600 group-hover:text-white transition-all">
                    {res.displayName[0].toUpperCase()}
                  </div>
                  
                  <div>
                    <h3 className="text-white font-bold group-hover:text-blue-400 transition-colors flex items-center gap-2">
                      {res.displayName}
                      <ChevronRight size={14} className="opacity-0 group-hover:opacity-100 transition-all text-slate-500" />
                    </h3>
                    <div className="flex items-center gap-2 mt-1">
                      <p className="text-[10px] font-mono text-slate-500 tracking-widest uppercase">{res.manCardId}</p>
                      {friendStatus && <span className="text-[8px] bg-emerald-500/10 text-emerald-500 px-2 py-0.5 rounded-md font-black uppercase border border-emerald-500/20">Friend</span>}
                      {pendingStatus && !friendStatus && <span className="text-[8px] bg-amber-500/10 text-amber-500 px-2 py-0.5 rounded-md font-black uppercase animate-pulse border border-amber-500/20">Pending</span>}
                    </div>
                  </div>
                </div>

                <div className="flex gap-2">
                  <button 
                    onClick={(e) => {
                      e.stopPropagation(); // Stop navigasi ke profil
                      setSelectedUser(res);
                    }}
                    className="p-3 bg-slate-800 hover:bg-blue-600 text-slate-300 hover:text-white rounded-2xl transition-all shadow-lg active:scale-90"
                  >
                    <Star size={20} />
                  </button>
                  
                  <button 
                    disabled={processingId === res.id || (pendingStatus && !friendStatus)}
                    onClick={(e) => handleAction(e, res.id, res.displayName)}
                    className={`p-3 rounded-2xl transition-all shadow-lg flex items-center gap-2 ${
                      friendStatus 
                      ? "bg-red-500/10 text-red-500 hover:bg-red-500 hover:text-white" 
                      : pendingStatus 
                      ? "bg-slate-800 text-slate-500 cursor-not-allowed"
                      : "bg-blue-600 text-white hover:bg-blue-500"
                    }`}
                  >
                    {processingId === res.id ? (
                      <Loader2 className="animate-spin" size={20} />
                    ) : friendStatus ? (
                      <UserMinus size={20} />
                    ) : pendingStatus ? (
                      <Clock size={20} />
                    ) : (
                      <UserPlus size={20} />
                    )}
                  </button>
                </div>
              </div>
            );
          })}

          {!loading && results.length === 0 && searchTerm && (
            <div className="text-center py-20 bg-slate-900/50 rounded-[40px] border border-dashed border-white/5">
              <p className="text-slate-500 text-sm italic">No gamers found with that ID or Email.</p>
            </div>
          )}
        </div>

        {selectedUser && (
          <AwardPointsModal 
            targetUser={selectedUser} 
            onClose={() => setSelectedUser(null)} 
          />
        )}
      </div>
    </div>
  );
};

export default SocialPage;