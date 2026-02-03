// src/components/dashboard/NotificationDropdown.jsx
import React from 'react';
import { useNotifications } from '../../hooks/useSubscriptions';
import { markNotifAsRead } from '../../lib/database';
import { Bell, Zap, UserPlus, Check } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const NotificationDropdown = ({ uid, isOpen, onClose }) => {
  const { notifications } = useNotifications(uid);

  if (!isOpen) return null;

  return (
    <div className="absolute right-0 mt-4 w-80 z-50">
      {/* Overlay klik di luar untuk menutup */}
      <div className="fixed inset-0" onClick={onClose} />
      
      <motion.div 
        initial={{ opacity: 0, y: -10, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        className="relative bg-slate-900 border border-white/10 rounded-[24px] shadow-2xl overflow-hidden"
      >
        <div className="p-4 border-b border-white/5 flex justify-between items-center bg-white/5">
          <h4 className="text-[10px] font-black uppercase tracking-widest text-white">Notifications</h4>
          <span className="text-[8px] bg-blue-600 px-2 py-0.5 rounded-full font-black uppercase">{notifications.length} New</span>
        </div>

        <div className="max-h-80 overflow-y-auto custom-scrollbar">
          {notifications.length > 0 ? (
            notifications.map((notif) => (
              <div 
                key={notif.id}
                onClick={async () => {
                  await markNotifAsRead(notif.id);
                }}
                className="p-4 border-b border-white/5 hover:bg-white/5 transition-all cursor-pointer flex gap-4 items-start group"
              >
                <div className={`mt-1 p-2 rounded-xl ${notif.type === 'friend_request' ? 'bg-purple-500/20 text-purple-500' : 'bg-amber-500/20 text-amber-500'}`}>
                  {notif.type === 'friend_request' ? <UserPlus size={14} /> : <Zap size={14} fill="currentColor" />}
                </div>
                <div className="flex-1">
                  <p className="text-[11px] text-slate-200 leading-relaxed">
                    <span className="font-black text-white">{notif.senderName}</span> {notif.message}
                  </p>
                  <p className="text-[8px] text-slate-500 mt-1 uppercase font-bold tracking-tighter">Baru saja</p>
                </div>
                <div className="opacity-0 group-hover:opacity-100 transition-all">
                  <Check size={12} className="text-slate-500" />
                </div>
              </div>
            ))
          ) : (
            <div className="p-10 text-center">
              <Bell className="mx-auto text-slate-700 mb-2" size={24} />
              <p className="text-[10px] text-slate-600 font-bold uppercase tracking-widest">Inbox is empty</p>
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
};

export default NotificationDropdown;