import { db } from "./firebase";
import { 
  doc, 
  updateDoc, 
  arrayUnion, 
  arrayRemove, 
  runTransaction, 
  collection, 
  addDoc,
  deleteDoc,
  serverTimestamp 
} from "firebase/firestore";

/**
 * 1. FUNGSI UPDATE PROFIL
 * Digunakan untuk ganti nama, bio, atau status "Masha Gold Lane".
 */
export const updateUserProfile = async (uid, data) => {
  const userRef = doc(db, "users", uid);
  try {
    await updateDoc(userRef, {
      ...data,
      updatedAt: serverTimestamp()
    });
    return { success: true };
  } catch (e) {
    console.error("Update Profile Error:", e);
    return { success: false, error: e };
  }
};

/**
 * 2. FUNGSI TRANSFER POIN (Atomic Transaction)
 * Sekarang dilengkapi dengan validasi saldo pengirim.
 */
export const transferPoints = async (senderId, senderName, receiverId, actionLabel, amount) => {
  const senderRef = doc(db, "users", senderId);
  const receiverRef = doc(db, "users", receiverId);
  const transRef = collection(db, "transactions");
  const notifRef = collection(db, "notifications");

  try {
    await runTransaction(db, async (transaction) => {
      // Ambil data pengirim dan penerima secara bersamaan
      const sDoc = await transaction.get(senderRef);
      const rDoc = await transaction.get(receiverRef);

      if (!sDoc.exists()) throw "Pengirim tidak ditemukan!";
      if (!rDoc.exists()) throw "User tujuan tidak ditemukan!";

      // --- LOGIKA VALIDASI SALDO ---
      const senderPoints = sDoc.data().points || 0;
      if (senderPoints < amount) {
        throw "Saldo Respect Points kamu tidak mencukupi!";
      }

      // 1. Potong Poin Pengirim
      transaction.update(senderRef, { points: senderPoints - amount });

      // 2. Tambah Poin Penerima
      const receiverNewPoints = (rDoc.data().points || 0) + amount;
      transaction.update(receiverRef, { points: receiverNewPoints });
      
      // 3. Catat Log Transaksi
      const newLogRef = doc(transRef);
      transaction.set(newLogRef, {
        senderId,
        receiverId,
        actionLabel,
        pointsChanged: amount,
        timestamp: serverTimestamp()
      });

      // 4. Kirim Notifikasi
      const newNotifRef = doc(notifRef);
      transaction.set(newNotifRef, {
        recipientId: receiverId,
        senderName: senderName || "Seseorang",
        message: `Menerima ${amount} Respect Points untuk aksi: ${actionLabel}`,
        read: false,
        timestamp: serverTimestamp()
      });
    });
    return { success: true };
  } catch (e) {
    // Error ini akan ditangkap oleh toast di UI
    console.error("Transaction failed: ", e);
    return { success: false, error: e };
  }
};

/**
 * 3. SISTEM PERTEMANAN (PENDING REQUEST)
 */

export const sendFriendRequest = async (senderId, senderName, receiverId) => {
  try {
    await addDoc(collection(db, "friend_requests"), {
      senderId,
      senderName,
      receiverId,
      status: "pending",
      timestamp: serverTimestamp()
    });

    await addDoc(collection(db, "notifications"), {
      recipientId: receiverId,
      senderName: senderName,
      message: `mengirimkan permintaan pertemanan.`,
      type: "friend_request",
      read: false,
      timestamp: serverTimestamp()
    });

    return { success: true };
  } catch (e) {
    return { success: false, error: e };
  }
};

export const acceptFriendRequest = async (requestId, userId, friendId) => {
  const myRef = doc(db, "users", userId);
  const friendRef = doc(db, "users", friendId);
  const requestDocRef = doc(db, "friend_requests", requestId);

  try {
    await runTransaction(db, async (transaction) => {
      transaction.update(myRef, { friends: arrayUnion(friendId) });
      transaction.update(friendRef, { friends: arrayUnion(userId) });
      transaction.delete(requestDocRef);
    });
    return { success: true };
  } catch (e) {
    return { success: false, error: e };
  }
};

export const cancelFriendRequest = async (requestId) => {
  try {
    await deleteDoc(doc(db, "friend_requests", requestId));
    return { success: true };
  } catch (e) {
    return { success: false, error: e };
  }
};

export const removeFriend = async (userId, friendId) => {
  const userRef = doc(db, "users", userId);
  const friendRef = doc(db, "users", friendId);
  
  try {
    await runTransaction(db, async (transaction) => {
      transaction.update(userRef, { friends: arrayRemove(friendId) });
      transaction.update(friendRef, { friends: arrayRemove(userId) });
    });
    return { success: true };
  } catch (e) {
    return { success: false, error: e };
  }
};

/**
 * 4. SISTEM NOTIFIKASI
 */

export const markNotifAsRead = async (notifId) => {
  try {
    const notifRef = doc(db, "notifications", notifId);
    await updateDoc(notifRef, { read: true });
    return { success: true };
  } catch (e) {
    console.error("Mark Notif Read Error:", e);
    return { success: false, error: e };
  }
};

/**
 * 5. SISTEM GEOLOKASI
 */
export const updateUserLocation = async (uid, latitude, longitude) => {
  const userRef = doc(db, "users", uid);
  try {
    await updateDoc(userRef, {
      location: { lat: latitude, lng: longitude },
      lastSeen: serverTimestamp()
    });
    return { success: true };
  } catch (e) {
    console.error("Update Location Error:", e);
    return { success: false, error: e };
  }
};

/**
 * 6. SISTEM TOP-UP POIN
 */
export const topUpPoints = async (uid, amount) => {
  const userRef = doc(db, "users", uid);
  const transRef = collection(db, "transactions");
  const notifRef = collection(db, "notifications");

  try {
    await runTransaction(db, async (transaction) => {
      const uDoc = await transaction.get(userRef);
      if (!uDoc.exists()) throw "User tidak ditemukan!";

      const currentPoints = uDoc.data().points || 0;
      transaction.update(userRef, { points: currentPoints + amount });

      const newLogRef = doc(transRef);
      transaction.set(newLogRef, {
        senderId: "SYSTEM_TOPUP",
        receiverId: uid,
        actionLabel: "Top-Up Respect Points",
        pointsChanged: amount,
        timestamp: serverTimestamp()
      });

      const newNotifRef = doc(notifRef);
      transaction.set(newNotifRef, {
        recipientId: uid,
        senderName: "ManCard System",
        message: `Top-up berhasil! Saldo kamu bertambah ${amount} Respect Points.`,
        type: "topup",
        read: false,
        timestamp: serverTimestamp()
      });
    });
    return { success: true };
  } catch (e) {
    console.error("Top-Up Error:", e);
    return { success: false, error: e };
  }
};