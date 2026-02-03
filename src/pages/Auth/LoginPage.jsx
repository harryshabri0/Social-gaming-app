import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Mail, Lock, Chrome, ArrowRight, Zap } from 'lucide-react';

const LoginPage = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  
  const { login, googleLogin } = useAuth();
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      setError('');
      setLoading(true);
      await login(email, password);
      // Arahkan ke akar "/" agar HomeRedirect di App.jsx menentukan tujuan (Admin/User)
      navigate("/"); 
    } catch (err) {
      setError('Gagal masuk. Periksa kembali email dan password Anda.');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    try {
      await googleLogin();
      navigate("/");
    } catch (err) {
      setError('Gagal masuk dengan Google.');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-950 p-4 font-sans">
      <div className="w-full max-w-md bg-slate-900 border border-white/5 p-10 rounded-[40px] shadow-2xl relative overflow-hidden">
        {/* Background Glow */}
        <div className="absolute -top-24 -left-24 w-48 h-48 bg-blue-600/20 rounded-full blur-3xl"></div>

        <div className="relative">
          <div className="flex justify-center mb-8">
            <div className="bg-blue-600 p-3 rounded-2xl shadow-lg shadow-blue-600/30">
              <Zap className="text-white" size={32} fill="currentColor" />
            </div>
          </div>

          <div className="text-center mb-10">
            <h1 className="text-3xl font-black text-white italic tracking-tighter">WELCOME BACK</h1>
            <p className="text-slate-500 text-sm mt-2 font-medium">Masuk untuk mengelola Man Card Anda.</p>
          </div>

          {error && (
            <div className="bg-red-500/10 border border-red-500/50 text-red-500 p-4 rounded-2xl mb-6 text-xs font-bold text-center">
              {error}
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div className="relative group">
              <Mail className="absolute left-4 top-4 text-slate-500 group-focus-within:text-blue-500 transition-colors" size={20} />
              <input 
                type="email" 
                placeholder="Email Address"
                className="w-full bg-slate-800/50 border border-slate-700 text-white pl-12 pr-4 py-4 rounded-2xl focus:outline-hidden focus:ring-2 focus:ring-blue-500/50 transition-all placeholder:text-slate-600"
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="relative group">
              <Lock className="absolute left-4 top-4 text-slate-500 group-focus-within:text-blue-500 transition-colors" size={20} />
              <input 
                type="password" 
                placeholder="Password"
                className="w-full bg-slate-800/50 border border-slate-700 text-white pl-12 pr-4 py-4 rounded-2xl focus:outline-hidden focus:ring-2 focus:ring-blue-500/50 transition-all placeholder:text-slate-600"
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            <div className="text-right">
              <Link to="/reset-password" size="sm" className="text-xs font-bold text-blue-500 hover:text-blue-400 transition-colors">
                Lupa Password?
              </Link>
            </div>

            <button 
              disabled={loading}
              className="w-full bg-blue-600 hover:bg-blue-500 text-white font-black py-4 rounded-2xl flex items-center justify-center gap-2 transition-all active:scale-95 shadow-xl shadow-blue-600/20 uppercase tracking-widest text-sm"
            >
              {loading ? "Processing..." : "Sign In"} <ArrowRight size={18} />
            </button>
          </form>

          <div className="relative my-8 text-center">
            <span className="bg-slate-900 px-4 text-slate-600 text-[10px] font-black uppercase tracking-widest relative z-10">Atau</span>
            <div className="absolute top-1/2 w-full h-px bg-white/5"></div>
          </div>

          <button 
            onClick={handleGoogleLogin}
            className="w-full bg-white text-slate-950 font-bold py-4 rounded-2xl flex items-center justify-center gap-3 transition-all active:scale-95 hover:bg-slate-100"
          >
            <Chrome size={20} /> Login dengan Google
          </button>

          <p className="text-center mt-10 text-slate-500 text-sm font-medium">
            Belum punya kartu? <Link to="/signup" className="text-blue-500 font-bold hover:underline">Daftar Sekarang</Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;