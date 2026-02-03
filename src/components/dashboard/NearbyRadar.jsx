import React, { useState, useEffect } from 'react';
import { db } from '../../lib/firebase';
import { collection, query, where, getDocs } from 'firebase/firestore';
import { useAuth } from '../../context/AuthContext';
import { updateUserLocation } from '../../lib/database';
import { MapPin, Users, Loader2, Navigation, Globe, ChevronRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const NearbyRadar = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [nearbyUsers, setNearbyUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  // Haversine Formula Tetap Dipakai untuk Menghitung Jarak
  const calculateDistance = (lat1, lon1, lat2, lon2) => {
    const R = 6371; 
    const dLat = (lat2 - lat1) * (Math.PI / 180);
    const dLon = (lon2 - lon1) * (Math.PI / 180);
    const a = 
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(lat1 * (Math.PI / 180)) * Math.cos(lat2 * (Math.PI / 180)) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c; 
  };

  useEffect(() => {
    const getAllGamersByDistance = async () => {
      if (!user) return;
      
      navigator.geolocation.getCurrentPosition(async (position) => {
        const { latitude, longitude } = position.coords;
        
        // Simpan lokasi terbaru Harry ke Firestore
        await updateUserLocation(user.uid, latitude, longitude);

        try {
          const q = query(
            collection(db, "users"),
            where("role", "==", "user") // Tetap filter hanya role user
          );
          
          const snap = await getDocs(q);
          const gamers = [];
          
          snap.forEach((doc) => {
            const data = doc.data();
            if (data.uid !== user.uid && data.location) {
              const dist = calculateDistance(
                latitude, longitude, 
                data.location.lat, data.location.lng
              );
              
              // TANPA FILTER RADIUS: Semua user dimasukkan
              gamers.push({ 
                ...data, 
                distance: dist 
              });
            }
          });

          // Urutkan dari yang terdekat (0km) ke paling jauh
          setNearbyUsers(gamers.sort((a, b) => a.distance - b.distance));
        } catch (err) {
          console.error("Radar Error:", err);
        } finally {
          setLoading(false);
        }
      }, (error) => {
        console.error("Geolocation Error:", error);
        setLoading(false);
      });
    };

    getAllGamersByDistance();
  }, [user]);

  // Fungsi Format Jarak agar Lebih Enak Dibaca
  const formatDistance = (dist) => {
    if (dist < 1) return `${(dist * 1000).toFixed(0)} m`;
    return `${dist.toFixed(1)} km`;
  };

  return (
    <section className="bg-slate-900 border border-white/5 rounded-[32px] p-6 shadow-2xl relative overflow-hidden">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-blue-600/20 rounded-xl">
            <Globe className="text-blue-500" size={20} />
          </div>
          <h3 className="text-lg font-black text-white italic tracking-tighter uppercase">Proximity Radar</h3>
        </div>
        <div className="flex items-center gap-1">
           <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" />
           <span className="text-[10px] font-black text-emerald-500 uppercase tracking-widest">Live</span>
        </div>
      </div>

      <div className="space-y-3">
        {loading ? (
          <div className="py-10 text-center flex flex-col items-center gap-2">
            <Loader2 className="animate-spin text-blue-600" size={24} />
            <p className="text-[9px] font-black text-slate-600 uppercase tracking-widest">Calculating proximities...</p>
          </div>
        ) : nearbyUsers.length > 0 ? (
          nearbyUsers.map((gamer) => (
            <div 
              key={gamer.uid}
              onClick={() => navigate(`/user/${gamer.uid}`)}
              className="flex items-center justify-between bg-white/5 border border-white/5 p-4 rounded-2xl hover:border-blue-500/30 transition-all cursor-pointer group"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-slate-800 flex items-center justify-center text-white font-black overflow-hidden border-2 border-white/5 group-hover:border-blue-500/50 transition-all">
                  {gamer.photoURL ? (
                    <img src={gamer.photoURL} className="w-full h-full object-cover" alt="" />
                  ) : gamer.displayName[0].toUpperCase()}
                </div>
                <div>
                  <p className="text-sm font-bold text-white uppercase italic group-hover:text-blue-400 transition-colors">
                    {gamer.displayName}
                  </p>
                  <div className="flex items-center gap-1 text-slate-500">
                    <MapPin size={10} />
                    <span className="text-[10px] font-bold uppercase tracking-tighter">
                      {formatDistance(gamer.distance)} Away
                    </span>
                  </div>
                </div>
              </div>
              <ChevronRight size={14} className="text-slate-700 group-hover:text-blue-500 transition-all" />
            </div>
          ))
        ) : (
          <div className="py-10 text-center bg-white/5 rounded-2xl border border-dashed border-white/10">
            <Users className="mx-auto text-slate-700 mb-2" size={24} />
            <p className="text-[10px] font-bold text-slate-600 uppercase tracking-widest">Searching for signals...</p>
          </div>
        )}
      </div>
    </section>
  );
};

export default NearbyRadar;