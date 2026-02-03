import React, { createContext, useContext, useState, useEffect } from 'react';
import { auth, db } from '../lib/firebase';
import { 
  onAuthStateChanged, 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signOut, 
  sendPasswordResetEmail,
  GoogleAuthProvider,
  signInWithPopup
} from 'firebase/auth';
import { doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore';
import { toast } from 'react-hot-toast';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Helper: Membuat ID unik MC-XXXXXXXXX
  const generateManCardId = () => {
    const randomNum = Math.floor(100000000 + Math.random() * 900000000);
    return `MC-${randomNum}`;
  };

  /**
   * SINKRONISASI PROFIL (Resilient Version)
   * Menjamin dokumen user tersedia di Firestore sebelum app memberikan akses penuh
   */
  const syncUserProfile = async (firebaseUser) => {
    const userRef = doc(db, "users", firebaseUser.uid);
    
    try {
      const userSnap = await getDoc(userRef);
      
      const isAdminEmail = firebaseUser.email === "harryshabri@gmail.com";
      const assignedRole = isAdminEmail ? "admin" : "user";

      if (!userSnap.exists()) {
        // Jika profil belum ada, buat baru dan TUNGGU sampai selesai
        const newUserProfile = {
          uid: firebaseUser.uid,
          email: firebaseUser.email,
          displayName: firebaseUser.displayName || "Gamer",
          manCardId: generateManCardId(),
          points: 100, 
          membershipTier: "free",
          role: assignedRole,
          createdAt: serverTimestamp(),
        };
        await setDoc(userRef, newUserProfile);
        return newUserProfile;
      } else {
        const existingData = userSnap.data();
        // Cek jika Harry perlu update role ke admin secara otomatis
        if (isAdminEmail && existingData.role !== "admin") {
          await setDoc(userRef, { role: "admin" }, { merge: true });
          return { ...existingData, role: "admin" };
        }
        return existingData;
      }
    } catch (error) {
      console.error("Firestore Sync Error:", error);
      return { 
        uid: firebaseUser.uid, 
        email: firebaseUser.email, 
        role: firebaseUser.email === "harryshabri@gmail.com" ? "admin" : "user" 
      };
    }
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      // Set loading true agar komponen Dashboard belum mount saat proses sinkron
      setLoading(true); 
      
      try {
        if (firebaseUser) {
          // PENTING: Tunggu proses sinkronisasi database selesai
          const profile = await syncUserProfile(firebaseUser);
          
          // Baru set user SETELAH profile dari Firestore didapat
          setUser({ ...firebaseUser, ...profile });
        } else {
          setUser(null);
        }
      } catch (err) {
        console.error("Auth State Error:", err);
        setUser(null);
      } finally {
        // loading ditutup paling akhir
        setLoading(false); 
      }
    });

    return unsubscribe;
  }, []);

  const signup = (email, password) => createUserWithEmailAndPassword(auth, email, password);
  const login = (email, password) => signInWithEmailAndPassword(auth, email, password);
  const logout = () => signOut(auth);
  const resetPassword = (email) => sendPasswordResetEmail(auth, email);
  
  const googleLogin = async () => {
    const provider = new GoogleAuthProvider();
    try {
      const result = await signInWithPopup(auth, provider);
      return result;
    } catch (error) {
      if (error.code !== 'auth/popup-closed-by-user') {
        toast.error("Gagal login dengan Google");
      }
      throw error;
    }
  };

  const value = { user, login, signup, logout, resetPassword, googleLogin, loading };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
};