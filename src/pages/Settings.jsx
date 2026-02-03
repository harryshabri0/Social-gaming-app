import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useUserProfile } from '../hooks/useSubscriptions';
import { updateUserProfile } from '../lib/database';
import { toast } from 'react-hot-toast';
import { User, ArrowLeft, Save, Gamepad2, Camera, Loader2 } from 'lucide-react';

const Settings = () => {
  const { user } = useAuth();
  const profile = useUserProfile(user?.uid);
  const navigate = useNavigate();
  const fileInputRef = useRef(null);

  const [loading, setLoading] = useState(false);
  const [imageFile, setImageFile] = useState(null);
  const [previewURL, setPreviewURL] = useState('');
  const [formData, setFormData] = useState({
    displayName: '',
    bio: '',
    signatureHero: '',
    photoURL: ''
  });

  useEffect(() => {
    if (profile) {
      setFormData({
        displayName: profile.displayName || '',
        bio: profile.bio || '',
        signatureHero: profile.signatureHero || '',
        photoURL: profile.photoURL || ''
      });
      setPreviewURL(profile.photoURL || '');
    }
  }, [profile]);

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      // Validasi ukuran file (opsional, misal max 2MB)
      if (file.size > 2 * 1024 * 1024) {
        return toast.error("Ukuran file terlalu besar (Maks 2MB)");
      }
      setImageFile(file);
      setPreviewURL(URL.createObjectURL(file));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      let finalPhotoURL = formData.photoURL;

      // INTEGRASI CLOUDINARY
      if (imageFile) {
        const preset = import.meta.env.VITE_CLOUDINARY_PRESET;
        const cloudName = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME;

        const data = new FormData();
        data.append("file", imageFile);
        data.append("upload_preset", preset);
        data.append("cloud_name", cloudName);

        const resp = await fetch(
          `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
          { method: "POST", body: data }
        );
        
        const resData = await resp.json();
        
        if (!resp.ok) {
          throw new Error(resData.error?.message || "Gagal upload ke Cloudinary");
        }
        
        finalPhotoURL = resData.secure_url;
      }

      // SIMPAN KE FIRESTORE
      const updateData = { ...formData, photoURL: finalPhotoURL };
      const result = await updateUserProfile(user.uid, updateData);

      if (result.success) {
        toast.success("Profil berhasil diperbarui!");
        navigate("/dashboard");
      } else {
        throw new Error("Gagal update database");
      }
    } catch (err) {
      console.error("Settings Error:", err);
      toast.error(err.message || "Terjadi kesalahan saat menyimpan.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white p-6 lg:p-12">
      <div className="max-w-2xl mx-auto">
        <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-slate-500 hover:text-white mb-8 transition-colors">
          <ArrowLeft size={20} /> Back to Dashboard
        </button>

        <h1 className="text-3xl font-black italic mb-10 tracking-tighter uppercase">Profile Settings</h1>

        <form onSubmit={handleSubmit} className="space-y-8 bg-slate-900 border border-white/5 p-8 rounded-[40px] shadow-2xl">
          
          {/* FOTO PROFIL VIA CLOUDINARY */}
          <div className="flex flex-col items-center gap-4">
            <div className="relative group">
              <div 
                className="w-32 h-32 rounded-[32px] bg-blue-600 flex items-center justify-center text-4xl font-black overflow-hidden border-4 border-slate-800 shadow-xl cursor-pointer"
                onClick={() => fileInputRef.current.click()}
              >
                {previewURL ? (
                  <img src={previewURL} alt="Avatar" className="w-full h-full object-cover" />
                ) : (
                  formData.displayName[0]?.toUpperCase() || '?'
                )}
                
                <div className="absolute inset-0 bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                  <Camera className="text-white" size={24} />
                </div>
              </div>
              
              <input 
                type="file" 
                ref={fileInputRef} 
                onChange={handleFileChange} 
                className="hidden" 
                accept="image/*"
              />
            </div>
            <p className="text-[10px] font-black uppercase text-slate-500 tracking-widest">Tap to change avatar</p>
          </div>

          <div className="space-y-6">
            <div>
              <label className="text-[10px] font-black uppercase text-slate-500 tracking-widest mb-2 block">Display Name</label>
              <div className="relative">
                <User className="absolute left-4 top-4 text-slate-600" size={18} />
                <input 
                  className="w-full bg-slate-800 border border-slate-700 rounded-2xl py-4 pl-12 pr-4 focus:ring-2 focus:ring-blue-500 outline-none"
                  value={formData.displayName}
                  onChange={(e) => setFormData({...formData, displayName: e.target.value})}
                  required
                />
              </div>
            </div>

            <div>
              <label className="text-[10px] font-black uppercase text-slate-500 tracking-widest mb-2 block">Signature Hero / Role</label>
              <div className="relative">
                <Gamepad2 className="absolute left-4 top-4 text-slate-600" size={18} />
                <input 
                  placeholder="Contoh: Masha Gold Lane"
                  className="w-full bg-slate-800 border border-slate-700 rounded-2xl py-4 pl-12 pr-4 focus:ring-2 focus:ring-amber-500 outline-none"
                  value={formData.signatureHero}
                  onChange={(e) => setFormData({...formData, signatureHero: e.target.value})}
                />
              </div>
            </div>

            <div>
              <label className="text-[10px] font-black uppercase text-slate-500 tracking-widest mb-2 block">Bio</label>
              <textarea 
                rows="3"
                className="w-full bg-slate-800 border border-slate-700 rounded-2xl p-4 focus:ring-2 focus:ring-blue-500 outline-none italic text-slate-300"
                value={formData.bio}
                onChange={(e) => setFormData({...formData, bio: e.target.value})}
              />
            </div>
          </div>

          <button 
            disabled={loading}
            type="submit"
            className="w-full bg-blue-600 hover:bg-blue-500 disabled:opacity-50 py-4 rounded-2xl font-black uppercase tracking-widest flex items-center justify-center gap-2 transition-all active:scale-95 shadow-lg shadow-blue-600/20"
          >
            {loading ? <Loader2 className="animate-spin" size={20} /> : <Save size={20} />}
            {loading ? "Uploading..." : "Save Changes"}
          </button>
        </form>
      </div>
    </div>
  );
};

export default Settings;