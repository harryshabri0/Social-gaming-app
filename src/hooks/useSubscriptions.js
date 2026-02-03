import { useState, useEffect } from 'react';
import { db } from '../lib/firebase';
import { 
  doc, 
  onSnapshot, 
  collection, 
  query, 
  where, 
  orderBy, 
  limit,
  or 
} from 'firebase/firestore';

/**
 * HOOK: Mendengarkan perubahan profil user
 */
export const useUserProfile = (uid) => {
  const [data, setData] = useState(null);

  useEffect(() => {
    if (!uid) return;
    
    const unsub = onSnapshot(doc(db, "users", uid), 
      (doc) => {
        if (doc.exists()) {
          setData({ id: doc.id, ...doc.data() });
        }
      },
      (error) => console.error("Profile Listener Error:", error)
    );

    return () => unsub();
  }, [uid]);

  return data;
};

/**
 * HOOK: Mendengarkan riwayat transaksi (Hanya yang Harry terlibat)
 * DIPERBARUI: Sekarang menunggu 'user.role' agar tidak terjadi Race Condition
 */
export const useTransactions = (user) => {
  const [transactions, setTransactions] = useState([]);

  useEffect(() => {
    // PROTEKSI: Jangan jalankan listener jika UID atau ROLE belum siap dari Firestore
    if (!user?.uid || !user?.role) {
      setTransactions([]);
      return;
    }

    try {
      const q = query(
        collection(db, "transactions"),
        or(
          where("senderId", "==", user.uid),
          where("receiverId", "==", user.uid)
        ),
        orderBy("timestamp", "desc"),
        limit(20)
      );
      
      const unsub = onSnapshot(q, 
        (snapshot) => {
          const myTx = snapshot.docs.map(doc => ({ 
            id: doc.id, 
            ...doc.data() 
          }));
          setTransactions(myTx);
        },
        (error) => {
          // BARIS 73: Penanganan error akses
          if (error.code === 'permission-denied') {
            console.warn("Transactions Listener: Menunggu sinkronisasi izin Firestore...");
          } else {
            console.error("Transactions Listener Error (Cek Index):", error);
          }
        }
      );

      return () => unsub();
    } catch (err) {
      console.error("Query Build Error:", err);
    }
  }, [user?.uid, user?.role]); // Menjadikan role sebagai dependensi

  return transactions;
};

/**
 * HOOK: Mendengarkan Notifikasi Masuk
 */
export const useNotifications = (uid) => {
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    if (!uid) return;

    const q = query(
      collection(db, "notifications"),
      where("recipientId", "==", uid),
      where("read", "==", false),
      orderBy("timestamp", "desc"),
      limit(10)
    );

    const unsub = onSnapshot(q, 
      (snapshot) => {
        const items = snapshot.docs.map(doc => ({ 
          id: doc.id, 
          ...doc.data() 
        }));
        setNotifications(items);
        setUnreadCount(items.length);
      },
      (error) => {
        console.error("Notifications Listener Error:", error);
      }
    );

    return () => unsub();
  }, [uid]);

  return { notifications, unreadCount };
};

/**
 * HOOK: Mendengarkan Permintaan Pertemanan yang MASUK
 */
export const useFriendRequests = (uid) => {
  const [requests, setRequests] = useState([]);

  useEffect(() => {
    if (!uid) return;

    const q = query(
      collection(db, "friend_requests"),
      where("receiverId", "==", uid),
      where("status", "==", "pending"),
      orderBy("timestamp", "desc")
    );

    const unsub = onSnapshot(q, (snapshot) => {
      setRequests(snapshot.docs.map(doc => ({ 
        id: doc.id, 
        ...doc.data() 
      })));
    }, (error) => console.error("Friend Requests Listener Error:", error));

    return () => unsub();
  }, [uid]);

  return requests;
};

/**
 * HOOK: Mendengarkan Permintaan Pertemanan yang DIKIRIM
 */
export const useSentFriendRequests = (uid) => {
  const [sentRequestIds, setSentRequestIds] = useState([]);

  useEffect(() => {
    if (!uid) return;

    const q = query(
      collection(db, "friend_requests"),
      where("senderId", "==", uid)
    );

    const unsub = onSnapshot(q, (snapshot) => {
      const ids = snapshot.docs.map(doc => doc.data().receiverId);
      setSentRequestIds(ids);
    }, (error) => console.error("Sent Requests Listener Error:", error));

    return () => unsub();
  }, [uid]);

  return sentRequestIds;
};