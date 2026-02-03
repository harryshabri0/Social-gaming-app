import React, { useEffect, useState } from 'react';
import { db } from '../../lib/firebase';
import { collection, query, where, orderBy, getDocs, limit } from 'firebase/firestore';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { Trophy, Medal, ExternalLink, Star, X, ChevronRight, Globe, Users } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const Leaderboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  
  const [leaderboard, setLeaderboard] = useState([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState('global'); 
  const [selectedPlayer, setSelectedPlayer] = useState(null);

  useEffect(() => {
    const fetchLeaderboard = async () => {
      if (!user) return;
      setLoading(true);

      try {
        let q;
        if (viewMode === 'friends') {
          if (!user.friends || user.friends.length === 0) {
            setLeaderboard([user]);
            setLoading(false);
            return;
          }

          const friendIds = [...user.friends, user.uid].slice(0, 30);
          
          q = query(
            collection(db, "users"),
            where("uid", "in", friendIds),
            where("role", "==", "user"),
            orderBy("points", "desc")
          );
        } else {
          q = query(
            collection(db, "users"),
            where("role", "==", "user"),
            orderBy("points", "desc"),
            limit(10)
          );
        }

        const snap = await getDocs(q);
        let players = snap.docs.map(doc => ({ id: doc.id, ...doc.data() }));

        const isMeInList = players.some(p => p.uid === user.uid);
        
        if (!isMeInList) {
          players.push(user);
          players.sort((a, b) => (b.points || 0) - (a.points || 0));
        }

        setLeaderboard(players);
      } catch (error) {
        console.error("Leaderboard Error:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchLeaderboard();
  }, [user, viewMode]);

  return (
    <div className="relative bg-slate-900 rounded-[32px] p-6 border border-white/5 shadow-2xl overflow-hidden">
      {/* Header & Toggle Switch */}
      <div className="flex flex-col gap-5 mb-8">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-amber-500/20 p-2 rounded-xl">
              <Trophy className="text-amber-500" size={20} />
            </div>
            <h1 className="text-xl font-black text-white italic tracking-tighter uppercase">Rankings</h1>
          </div>
        </div>

        <div className="flex bg-slate-950 p-1 rounded-2xl border border-white/5">
          <button 
            onClick={() => setViewMode('global')}
            className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${
              viewMode === 'global' ? 'bg-blue-600 text-white shadow-lg' : 'text-slate-500 hover:text-slate-300'
            }`}
          >
            <Globe size={14} /> Global
          </button>
          <button 
            onClick={() => setViewMode('friends')}
            className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${
              viewMode === 'friends' ? 'bg-blue-600 text-white shadow-lg' : 'text-slate-500 hover:text-slate-300'
            }`}
          >
            <Users size={14} /> Friends
          </button>
        </div>
      </div>
      
      {/* Players List */}
      <div className="space-y-3">
        {loading ? (
          <div className="py-20 text-center animate-pulse">
            <p className="text-[10px] font-black text-slate-600 uppercase tracking-[0.3em]">Syncing Rankings...</p>
          </div>
        ) : (
          leaderboard.map((player, index) => {
            const isMe = player.uid === user.uid;
            return (
              <motion.div 
                key={player.uid} 
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                whileHover={{ x: 5 }}
                onClick={() => setSelectedPlayer(player)}
                className={`flex justify-between items-center p-4 rounded-[24px] cursor-pointer group transition-all ${
                  isMe 
                  ? 'bg-blue-600/20 border border-blue-500 shadow-lg' 
                  : 'bg-white/5 border border-white/5 hover:border-white/10'
                }`}
              >
                <div className="flex items-center gap-4">
                  <div className="w-6 text-center font-black text-slate-600 text-xs italic">
                    #{index + 1}
                  </div>
                  
                  {/* Foto Profil Pemain */}
                  <div className={`w-11 h-11 rounded-xl flex items-center justify-center font-black text-white text-lg border-2 overflow-hidden ${isMe ? 'bg-blue-600 border-blue-400' : 'bg-slate-800 border-white/10'}`}>
                    {player.photoURL ? (
                      <img 
                        src={player.photoURL} 
                        alt={player.displayName} 
                        // FIX: Menambahkan anonymous agar Cloudinary tidak diblokir
                        crossOrigin="anonymous"
                        className="w-full h-full object-cover" 
                      />
                    ) : (
                      player.displayName?.[0]?.toUpperCase() || '?'
                    )}
                  </div>

                  <div>
                    <p className={`font-black text-sm uppercase italic tracking-tight ${isMe ? 'text-blue-400' : 'text-slate-200'}`}>
                      {player.displayName} {isMe && "(You)"}
                    </p>
                    <p className="text-[9px] text-slate-500 font-mono uppercase tracking-tighter">{player.manCardId}</p>
                  </div>
                </div>

                <div className="text-right">
                  <p className={`font-black tracking-tighter leading-none ${isMe ? 'text-blue-400 text-lg' : 'text-white text-md'}`}>
                    {(player.points || 0).toLocaleString()}
                  </p>
                  <p className="text-[8px] text-slate-600 uppercase font-black tracking-widest mt-1">Respect</p>
                </div>
              </motion.div>
            );
          })
        )}
      </div>

      {/* QUICK ACTION OVERLAY */}
      <AnimatePresence>
        {selectedPlayer && (
          <motion.div 
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="absolute inset-0 z-40 bg-slate-950/95 backdrop-blur-md flex items-center justify-center p-8 rounded-[32px]"
          >
            <div className="w-full text-center space-y-4">
              {/* Foto Profil di Menu Overlay */}
              <div className="w-20 h-20 bg-blue-600 rounded-[24px] mx-auto flex items-center justify-center text-3xl font-black text-white border-4 border-slate-900 shadow-2xl overflow-hidden">
                {selectedPlayer.photoURL ? (
                  <img 
                    src={selectedPlayer.photoURL} 
                    alt={selectedPlayer.displayName} 
                    // FIX: Menambahkan anonymous agar Cloudinary tidak diblokir
                    crossOrigin="anonymous"
                    className="w-full h-full object-cover" 
                  />
                ) : (
                  selectedPlayer.displayName?.[0]?.toUpperCase() || '?'
                )}
              </div>
              <h4 className="text-xl font-black text-white uppercase italic tracking-tighter">{selectedPlayer.displayName}</h4>
              
              <div className="grid gap-2">
                <button 
                  onClick={() => navigate(`/user/${selectedPlayer.uid}`)}
                  className="w-full py-4 bg-blue-600 text-white rounded-2xl font-black uppercase tracking-widest text-[10px] active:scale-95 transition-all"
                >
                  <ExternalLink size={14} className="inline mr-2" /> View Full Profile
                </button>
                {selectedPlayer.uid !== user.uid && (
                  <button 
                    onClick={() => navigate(`/user/${selectedPlayer.uid}?award=true`)}
                    className="w-full py-4 bg-white/5 border border-white/10 text-white rounded-2xl font-black uppercase tracking-widest text-[10px] active:scale-95 transition-all"
                  >
                    <Star size={14} className="inline mr-2 text-amber-500" fill="currentColor" /> Give Respect
                  </button>
                )}
                <button onClick={() => setSelectedPlayer(null)} className="py-2 text-slate-500 font-black text-[10px] uppercase tracking-widest hover:text-white transition-all">
                  <X size={14} className="inline mr-1" /> Close Menu
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Leaderboard;