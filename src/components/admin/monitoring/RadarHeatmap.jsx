import React, { useState, useEffect } from 'react';
import { db } from '../../../lib/firebase';
import { collection, onSnapshot } from 'firebase/firestore';
import { MapPin, Globe, Loader2 } from 'lucide-react';
import { motion } from 'framer-motion';

const RadarHeatmap = () => {
  const [hotspots, setHotspots] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsub = onSnapshot(collection(db, "users"), (snap) => {
      const locationGroups = {};
      
      snap.docs.forEach(doc => {
        const data = doc.data();
        const lat = data.location?.lat;
        const lng = data.location?.lng;

        if (lat && lng) {
          // Membulatkan koordinat ke 1 desimal (~11km range) untuk pengelompokan
          const areaKey = `${lat.toFixed(1)}, ${lng.toFixed(1)}`;
          locationGroups[areaKey] = (locationGroups[areaKey] || 0) + 1;
        }
      });
      
      const sorted = Object.entries(locationGroups)
        .map(([coord, count]) => ({ coord, count }))
        .sort((a, b) => b.count - a.count);
        
      setHotspots(sorted);
      setLoading(false);
    });
    return unsub;
  }, []);

  return (
    <div className="bg-slate-900 border border-white/5 rounded-[32px] p-6 h-[400px] flex flex-col">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-sm font-black uppercase tracking-widest text-white flex items-center gap-2">
          <Globe size={16} className="text-blue-500" /> Regional Hotspots
        </h3>
      </div>

      <div className="flex-1 overflow-y-auto space-y-4 pr-2 custom-scrollbar">
        {loading ? (
          <div className="flex flex-col items-center justify-center h-full gap-2">
            <Loader2 className="animate-spin text-slate-700" size={24} />
            <p className="text-[10px] font-black text-slate-700 uppercase">Scanning Frequencies...</p>
          </div>
        ) : hotspots.length > 0 ? (
          hotspots.map((spot, index) => (
            <div key={spot.coord} className="space-y-2">
              <div className="flex justify-between text-[10px] font-black uppercase">
                <span className="text-slate-400 flex items-center gap-1">
                  <MapPin size={10} className="text-blue-500" /> Area: {spot.coord}
                </span>
                <span className="text-blue-400">{spot.count} Players</span>
              </div>
              <div className="h-1.5 bg-slate-950 rounded-full overflow-hidden">
                <motion.div 
                  initial={{ width: 0 }}
                  animate={{ width: `${Math.min((spot.count / 10) * 100, 100)}%` }}
                  className={`h-full rounded-full ${index === 0 ? 'bg-blue-500 shadow-[0_0_8px_rgba(59,130,246,0.4)]' : 'bg-slate-700'}`}
                />
              </div>
            </div>
          ))
        ) : (
          <p className="text-center py-20 text-[10px] text-slate-600 uppercase font-black">No Coordinate Data Found</p>
        )}
      </div>
    </div>
  );
};

export default RadarHeatmap;