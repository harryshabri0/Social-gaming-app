import React, { useState, useEffect } from 'react';
import { db } from '../../../lib/firebase';
import { collection, query, orderBy, onSnapshot, updateDoc, doc } from 'firebase/firestore';
import { MessageSquare, CheckCircle2, Clock } from 'lucide-react';
import { toast } from 'react-hot-toast';

const TicketHub = () => {
  const [tickets, setTickets] = useState([]);

  useEffect(() => {
    const q = query(collection(db, "tickets"), orderBy("createdAt", "desc"));
    const unsub = onSnapshot(q, (snap) => {
      setTickets(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    });
    return unsub;
  }, []);

  const toggleStatus = async (id, currentStatus) => {
    try {
      await updateDoc(doc(db, "tickets", id), {
        status: currentStatus === 'open' ? 'closed' : 'open'
      });
      toast.success("Status tiket diperbarui!");
    } catch (err) { toast.error("Gagal update tiket"); }
  };

  return (
    <div className="bg-slate-900 border border-white/5 rounded-[40px] shadow-2xl overflow-hidden col-span-full">
      <div className="p-8 border-b border-white/5 bg-white/2 flex items-center gap-3">
        <MessageSquare className="text-blue-500" size={20} />
        <h2 className="font-bold text-white text-lg">Support Ticket Hub</h2>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-800/30 text-[10px] uppercase font-black text-slate-500">
            <tr>
              <th className="p-6">User / Date</th>
              <th className="p-6">Issue</th>
              <th className="p-6">Status</th>
              <th className="p-6 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {tickets.map(t => (
              <tr key={t.id} className="hover:bg-white/[0.02]">
                <td className="p-6 font-mono text-[10px] text-slate-400">
                  {t.userEmail} <br /> {t.createdAt?.toDate().toLocaleDateString()}
                </td>
                <td className="p-6 text-white font-bold">{t.subject}</td>
                <td className="p-6 text-[10px] font-black uppercase">
                  <span className={t.status === 'open' ? 'text-amber-500' : 'text-emerald-500'}>
                    {t.status}
                  </span>
                </td>
                <td className="p-6 text-right">
                  <button 
                    onClick={() => toggleStatus(t.id, t.status)}
                    className="p-3 bg-slate-800 rounded-2xl hover:text-blue-400 transition-all"
                  >
                    {t.status === 'open' ? <Clock size={18} /> : <CheckCircle2 size={18} />}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default TicketHub;