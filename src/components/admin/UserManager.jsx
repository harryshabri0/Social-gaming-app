import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom'; // Import useNavigate
import { db } from '../../lib/firebase';
import { 
  collection, 
  onSnapshot, 
  doc, 
  updateDoc, 
  query, 
  orderBy 
} from 'firebase/firestore';
import { 
  ShieldCheck, 
  User, 
  Crown, 
  Ban, 
  Search, 
  CheckCircle2, 
  XCircle,
  ShieldAlert,
  ArrowLeft // Import Ikon Back
} from 'lucide-react';
import { toast } from 'react-hot-toast';

const UserManager = () => {
  const navigate = useNavigate(); // Inisialisasi navigasi
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  // 1. Listen to User Data (Real-time)
  useEffect(() => {
    const q = query(collection(db, "users"), orderBy("createdAt", "desc"));
    const unsub = onSnapshot(q, (snapshot) => {
      setUsers(snapshot.docs.map(d => ({ id: d.id, ...d.data() })));
      setLoading(false);
    });
    return unsub;
  }, []);

  // 2. Logic: Update User Status
  const updateUserStatus = async (uid, field, newValue, label) => {
    if (!window.confirm(`Ubah ${label} untuk user ini?`)) return;
    
    try {
      await updateDoc(doc(db, "users", uid), { [field]: newValue });
      toast.success(`${label} berhasil diperbarui!`);
    } catch (err) {
      toast.error("Gagal memperbarui: " + err.message);
    }
  };

  const filteredUsers = users.filter(u => 
    u.displayName?.toLowerCase().includes(searchTerm.toLowerCase()) || 
    u.manCardId?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="p-6 bg-slate-950 min-h-screen text-white font-sans">
      
      {/* 1. Tombol Kembali (Navigasi Cepat) */}
      <div className="max-w-7xl mx-auto mb-6">
        <button 
          onClick={() => navigate('/admin')} 
          className="flex items-center gap-2 text-slate-500 hover:text-blue-400 transition-all group"
        >
          <div className="p-2 bg-slate-900 border border-white/5 rounded-xl group-hover:border-blue-500/50">
            <ArrowLeft size={16} className="group-hover:-translate-x-1 transition-transform" />
          </div>
          <span className="text-[10px] font-black uppercase tracking-[0.2em]">Back to Admin Center</span>
        </button>
      </div>

      {/* 2. Header & Search */}
      <div className="max-w-7xl mx-auto mb-8 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-2xl font-black italic tracking-tighter uppercase flex items-center gap-2">
            <ShieldCheck className="text-blue-500" /> Access Management
          </h2>
          <p className="text-slate-500 text-[10px] font-black uppercase tracking-widest mt-1">Control roles, tiers, and security.</p>
        </div>

        <div className="relative w-full md:w-80">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={16} />
          <input 
            type="text" 
            placeholder="Search Name or ManCard ID..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-slate-900 border border-white/5 rounded-2xl py-3 pl-12 pr-4 text-sm focus:border-blue-500 outline-none transition-all"
          />
        </div>
      </div>

      {/* 3. User Table */}
      <div className="max-w-7xl mx-auto bg-slate-900 border border-white/5 rounded-[32px] overflow-hidden shadow-2xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-slate-800/50 text-[10px] text-slate-500 uppercase font-black tracking-widest border-b border-white/5">
                <th className="p-6">User Info</th>
                <th className="p-6">Role</th>
                <th className="p-6">Membership</th>
                <th className="p-6">Access Status</th>
                <th className="p-6 text-right">Security</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {filteredUsers.map((u) => (
                <tr key={u.uid} className={`hover:bg-white/[0.02] transition-all ${u.isBanned ? 'opacity-50 grayscale' : ''}`}>
                  <td className="p-6">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-slate-800 flex items-center justify-center font-black text-blue-500 border border-white/5">
                        {u.photoURL ? (
                          <img src={u.photoURL} alt="" className="w-full h-full object-cover rounded-xl" crossOrigin="anonymous" />
                        ) : (
                          u.displayName?.[0]?.toUpperCase()
                        )}
                      </div>
                      <div>
                        <p className="text-sm font-black uppercase italic text-white leading-none">{u.displayName}</p>
                        <p className="text-[9px] font-mono text-slate-500 mt-1">{u.manCardId}</p>
                      </div>
                    </div>
                  </td>

                  {/* Role Switcher */}
                  <td className="p-6">
                    <button 
                      onClick={() => updateUserStatus(u.uid, 'role', u.role === 'admin' ? 'user' : 'admin', 'Role')}
                      className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-tighter transition-all ${
                        u.role === 'admin' ? 'bg-purple-500/10 text-purple-500 border border-purple-500/20' : 'bg-slate-800 text-slate-400'
                      }`}
                    >
                      {u.role === 'admin' ? <ShieldAlert size={12} /> : <User size={12} />}
                      {u.role || 'user'}
                    </button>
                  </td>

                  {/* Membership Tier Manager */}
                  <td className="p-6">
                    <button 
                      onClick={() => updateUserStatus(u.uid, 'membershipTier', u.membershipTier === 'premium' ? 'free' : 'premium', 'Tier')}
                      className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-tighter transition-all ${
                        u.membershipTier === 'premium' ? 'bg-amber-500/10 text-amber-500 border border-amber-500/20' : 'bg-slate-800 text-slate-400'
                      }`}
                    >
                      <Crown size={12} className={u.membershipTier === 'premium' ? 'fill-amber-500' : ''} />
                      {u.membershipTier || 'free'}
                    </button>
                  </td>

                  {/* Access Status Indicator */}
                  <td className="p-6">
                    {u.isBanned ? (
                      <span className="flex items-center gap-1.5 text-red-500 text-[10px] font-black uppercase">
                        <XCircle size={14} /> Suspended
                      </span>
                    ) : (
                      <span className="flex items-center gap-1.5 text-emerald-500 text-[10px] font-black uppercase">
                        <CheckCircle2 size={14} /> Active
                      </span>
                    )}
                  </td>

                  {/* Ban/Suspend System */}
                  <td className="p-6 text-right">
                    <button 
                      onClick={() => updateUserStatus(u.uid, 'isBanned', !u.isBanned, u.isBanned ? 'Unban' : 'Suspend')}
                      className={`p-2.5 rounded-xl transition-all active:scale-90 ${
                        u.isBanned ? 'bg-emerald-500/10 text-emerald-500 hover:bg-emerald-500 hover:text-white' : 'bg-red-500/10 text-red-500 hover:bg-red-500 hover:text-white'
                      }`}
                    >
                      {u.isBanned ? <CheckCircle2 size={18} /> : <Ban size={18} />}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default UserManager;