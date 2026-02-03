import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { Link } from 'react-router-dom';
import { Mail, ArrowLeft, Send } from 'lucide-react';

const ResetPassword = () => {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const { resetPassword } = useAuth();

  const handleReset = async (e) => {
    e.preventDefault();
    try {
      setError('');
      setMessage('');
      await resetPassword(email);
      setMessage('Check your inbox for further instructions');
    } catch (err) {
      setError('Failed to reset password: ' + err.message);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-950 p-4">
      <div className="w-full max-w-md bg-slate-900 border border-slate-800 p-8 rounded-3xl shadow-2xl">
        <Link to="/login" className="text-slate-500 hover:text-white flex items-center gap-2 mb-6 transition-colors">
          <ArrowLeft size={18} /> Back to Login
        </Link>
        
        <h2 className="text-2xl font-bold text-white mb-2">Reset Password</h2>
        <p className="text-slate-400 mb-8">We will send a reset link to your email.</p>

        {error && <div className="bg-red-500/10 border border-red-500 text-red-500 p-3 rounded-xl mb-4 text-sm">{error}</div>}
        {message && <div className="bg-green-500/10 border border-green-500 text-green-500 p-3 rounded-xl mb-4 text-sm">{message}</div>}

        <form onSubmit={handleReset} className="space-y-4">
          <div className="relative group">
            <Mail className="absolute left-4 top-3.5 text-slate-500 group-focus-within:text-blue-500 transition-colors" size={20} />
            <input 
              type="email" 
              placeholder="Your Email"
              className="w-full bg-slate-800/50 border border-slate-700 text-white pl-12 pr-4 py-3.5 rounded-2xl focus:outline-hidden focus:ring-2 focus:ring-blue-500/50 transition-all"
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <button className="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold py-4 rounded-2xl flex items-center justify-center gap-2 transition-all active:scale-95">
            <Send size={20} /> Send Reset Link
          </button>
        </form>
      </div>
    </div>
  );
};

export default ResetPassword;