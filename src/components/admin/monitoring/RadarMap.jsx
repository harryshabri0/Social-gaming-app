import React, { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import { db } from '../../../lib/firebase';
import { collection, onSnapshot } from 'firebase/firestore';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css'; 

// Fix untuk ikon marker Leaflet
import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';

let DefaultIcon = L.icon({
    iconUrl: icon,
    shadowUrl: iconShadow,
    iconSize: [25, 41],
    iconAnchor: [12, 41]
});
L.Marker.prototype.options.icon = DefaultIcon;

const RadarMap = () => {
  const [userLocations, setUserLocations] = useState([]);

  useEffect(() => {
    // Memantau koleksi users secara real-time
    const unsub = onSnapshot(collection(db, "users"), (snap) => {
      const locations = snap.docs
        .map(doc => ({ id: doc.id, ...doc.data() }))
        .filter(user => 
          // SOLUSI 1: Validasi ketat untuk mencegah Invalid LatLng
          user.location && 
          typeof user.location.lat === 'number' && 
          typeof user.location.lng === 'number'
        );
      
      setUserLocations(locations);
      console.log(`🛰️ Radar Update: ${locations.length} valid coordinates mapped.`);
    }, (error) => {
      // Menangani error permission atau network agar tidak crash silent
      console.error("❌ Firestore Map Listener Error:", error);
    });

    return unsub;
  }, []);

  return (
    <div className="bg-slate-900 border border-white/5 rounded-[32px] p-2 h-[450px] overflow-hidden shadow-2xl relative font-sans">
      {/* Overlay Status */}
      <div className="absolute top-4 left-4 z-[1000] bg-slate-950/80 backdrop-blur-md px-4 py-2 rounded-xl border border-white/10">
         <div className="flex items-center gap-2">
           <div className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-pulse" />
           <p className="text-[10px] font-black text-blue-400 uppercase tracking-widest">
             Live Radar System
           </p>
         </div>
      </div>

      <MapContainer 
        center={[-6.4025, 106.7942]} // Default Center: Depok
        zoom={11} 
        style={{ height: '100%', width: '100%', borderRadius: '24px' }}
      >
        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution='&copy; OpenStreetMap'
        />
        
        {userLocations.map((user) => (
          <Marker 
            key={user.id} 
            // Menggunakan properti yang sudah divalidasi oleh filter
            position={[user.location.lat, user.location.lng]}
          >
            <Popup>
              <div className="text-slate-900 p-1">
                <p className="font-black uppercase italic text-xs mb-1">{user.displayName}</p>
                <p className="text-[9px] text-slate-500 font-mono mb-2">{user.manCardId}</p>
                <div className="py-1 px-2 bg-blue-50 rounded text-[9px] font-bold text-blue-600 border border-blue-100">
                  Respect: {user.points || 0} PTS
                </div>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
};

export default RadarMap;