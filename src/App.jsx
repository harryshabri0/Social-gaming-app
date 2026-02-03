import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { Toaster } from 'react-hot-toast';
import { AnimatePresence, motion } from 'framer-motion';

// Import Halaman
import LoginPage from './pages/Auth/LoginPage';
import SignupPage from './pages/Auth/SignupPage';
import ResetPassword from './pages/Auth/ResetPassword';
import Dashboard from './pages/Dashboard';
import SocialPage from './pages/Social';
import AdminDashboard from './pages/AdminDashboard';
import Settings from './pages/Settings';
import UserProfile from './pages/UserProfile'; 

// IMPORT ADMIN COMPONENTS
import BalanceControlPanel from './components/admin/BalanceControlPanel';
import UserManager from './components/admin/UserManager';
import GlobalNotificationCenter from './components/admin/GlobalNotificationCenter'; // IMPORT BARU

/**
 * 1. LOADING SCREEN
 */
const LoadingScreen = () => (
  <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center gap-4">
    <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
    <p className="text-slate-500 font-mono text-[10px] uppercase tracking-[0.3em] animate-pulse">Syncing System...</p>
  </div>
);

/**
 * 2. PAGE TRANSITION WRAPPER
 */
const PageTransition = ({ children }) => (
  <motion.div
    initial={{ opacity: 0, y: 10 }}
    animate={{ opacity: 1, y: 0 }}
    exit={{ opacity: 0, y: -10 }}
    transition={{ duration: 0.3, ease: "easeOut" }}
  >
    {children}
  </motion.div>
);

/**
 * 3. HOME REDIRECT
 */
const HomeRedirect = () => {
  const { user, loading } = useAuth();
  if (loading) return <LoadingScreen />;
  if (!user) return <Navigate to="/login" />;
  
  return user.role === 'admin' 
    ? <Navigate to="/admin" /> 
    : <Navigate to="/dashboard" />;
};

/**
 * 4. ROUTE GUARDS
 */
const ProtectedRoute = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return <LoadingScreen />;
  return user ? children : <Navigate to="/login" />;
};

const PublicRoute = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return null;
  return !user ? children : <Navigate to="/" />;
};

const AdminRoute = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return <LoadingScreen />;
  if (!user || user.role !== "admin") return <Navigate to="/dashboard" />;
  return children;
};

/**
 * 5. ANIMATED ROUTES
 */
const AnimatedRoutes = () => {
  const location = useLocation();
  
  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        <Route path="/" element={<HomeRedirect />} />

        {/* Rute Publik */}
        <Route path="/login" element={<PublicRoute><PageTransition><LoginPage /></PageTransition></PublicRoute>} />
        <Route path="/signup" element={<PublicRoute><PageTransition><SignupPage /></PageTransition></PublicRoute>} />
        <Route path="/reset-password" element={<PublicRoute><PageTransition><ResetPassword /></PageTransition></PublicRoute>} />

        {/* Rute User */}
        <Route path="/dashboard" element={<ProtectedRoute><PageTransition><Dashboard /></PageTransition></ProtectedRoute>} />
        <Route path="/social" element={<ProtectedRoute><PageTransition><SocialPage /></PageTransition></ProtectedRoute>} />
        <Route path="/user/:id" element={<ProtectedRoute><PageTransition><UserProfile /></PageTransition></ProtectedRoute>} />
        <Route path="/settings" element={<ProtectedRoute><PageTransition><Settings /></PageTransition></ProtectedRoute>} />

        {/* Rute Admin Utama */}
        <Route path="/admin" element={<AdminRoute><PageTransition><AdminDashboard /></PageTransition></AdminRoute>} />
        
        {/* Rute Admin: Panel Saldo */}
        <Route 
          path="/admin/points" 
          element={
            <AdminRoute>
              <PageTransition>
                <BalanceControlPanel />
              </PageTransition>
            </AdminRoute>
          } 
        />

        {/* Rute Admin: User Manager */}
        <Route 
          path="/admin/users" 
          element={
            <AdminRoute>
              <PageTransition>
                <UserManager />
              </PageTransition>
            </AdminRoute>
          } 
        />

        {/* RUTE BARU: Global Notification Center */}
        <Route 
          path="/admin/notifications" 
          element={
            <AdminRoute>
              <PageTransition>
                <GlobalNotificationCenter />
              </PageTransition>
            </AdminRoute>
          } 
        />

        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </AnimatePresence>
  );
};

/**
 * 6. MAIN APP COMPONENT
 */
function App() {
  return (
    <AuthProvider>
      <Router>
        <Toaster 
          position="top-right" 
          toastOptions={{
            style: {
              background: '#0f172a',
              color: '#f8fafc',
              border: '1px solid rgba(255,255,255,0.1)',
              borderRadius: '16px',
              fontSize: '12px',
              fontWeight: 'bold'
            },
          }}
        />
        
        <div className="min-h-screen bg-slate-950 font-sans antialiased selection:bg-blue-600/30">
          <AnimatedRoutes />
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;