import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { SocketProvider } from './context/SocketContext';
import Layout from './components/layout/Layout';
import PwaInstallBanner from './components/layout/PwaInstallBanner';
import Home from './pages/Home';
import Explore from './pages/Explore';
import Rentals from './pages/Rentals';
import Messages from './pages/Messages';
import Leaderboard from './pages/Leaderboard';
import Profile from './pages/Profile';
import PublicProfile from './pages/PublicProfile';
import Wallet from './pages/Wallet';
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';
import Setup from './pages/auth/Setup';
import CreateListing from './pages/listings/CreateListing';
import ListingDetail from './pages/listings/ListingDetail';
import Spinner from './components/ui/Spinner';

function ProtectedRoute({ children }) {
  const { isAuthenticated, isLoading } = useAuth();
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F4F4EE]">
        <Spinner />
      </div>
    );
  }
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  return children;
}

function RoutePersistence({ isAuthenticated }) {
  const location = useLocation();
  const navigate = useNavigate();

  // Restore last active route if OS evicted & reloaded the PWA after app-switching
  useEffect(() => {
    if (!isAuthenticated) return;
    const isFreshBoot = !sessionStorage.getItem('rentlo_session_active');
    sessionStorage.setItem('rentlo_session_active', '1');
    if (isFreshBoot && location.pathname === '/') {
      const last = localStorage.getItem('rentlo_last_route');
      if (last && last !== '/' && !last.startsWith('/login') && !last.startsWith('/register')) {
        navigate(last, { replace: true });
      }
    }
  }, [isAuthenticated]); // eslint-disable-line react-hooks/exhaustive-deps

  // Persist current route + scroll position across app switches
  useEffect(() => {
    if (!isAuthenticated) return;
    const fullPath = `${location.pathname}${location.search}`;
    if (!fullPath.startsWith('/login') && !fullPath.startsWith('/register')) {
      localStorage.setItem('rentlo_last_route', fullPath);
    }

    const scrollKey = `rentlo_scroll:${fullPath}`;
    const savedY = Number(sessionStorage.getItem(scrollKey) || 0);
    if (savedY > 0) {
      requestAnimationFrame(() => window.scrollTo(0, savedY));
    }

    const saveScroll = () => {
      sessionStorage.setItem(scrollKey, String(window.scrollY || 0));
    };
    window.addEventListener('pagehide', saveScroll);
    document.addEventListener('visibilitychange', saveScroll);
    return () => {
      saveScroll();
      window.removeEventListener('pagehide', saveScroll);
      document.removeEventListener('visibilitychange', saveScroll);
    };
  }, [isAuthenticated, location.pathname, location.search]);

  return null;
}

function AppRoutes() {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F4F4EE]">
        <Spinner />
      </div>
    );
  }

  return (
    <>
      <RoutePersistence isAuthenticated={isAuthenticated} />
      <Routes>
      <Route path="/login" element={isAuthenticated ? <Navigate to="/" replace /> : <Login />} />
      <Route path="/register" element={isAuthenticated ? <Navigate to="/" replace /> : <Register />} />

      <Route
        path="/setup"
        element={
          <ProtectedRoute>
            <Setup />
          </ProtectedRoute>
        }
      />

      <Route
        path="/listings/create"
        element={
          <ProtectedRoute>
            <SocketProvider>
              <Layout>
                <CreateListing />
              </Layout>
            </SocketProvider>
          </ProtectedRoute>
        }
      />

      <Route
        path="/listings/:id"
        element={
          <SocketProvider>
            <Layout>
              <ListingDetail />
            </Layout>
          </SocketProvider>
        }
      />

      <Route
        path="/*"
        element={
          <ProtectedRoute>
            <SocketProvider>
              <Layout>
                <Routes>
                  <Route path="/" element={<Home />} />
                  <Route path="/explore" element={<Explore />} />
                  <Route path="/rentals" element={<Rentals />} />
                  <Route path="/messages" element={<Messages />} />
                  <Route path="/leaderboard" element={<Leaderboard />} />
                  <Route path="/wallet" element={<Wallet />} />
                  <Route path="/profile" element={<Profile />} />
                  <Route path="/users/:id" element={<PublicProfile />} />
                  <Route path="/listings/create" element={<CreateListing />} />
                  <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
              </Layout>
            </SocketProvider>
          </ProtectedRoute>
        }
      />
    </Routes>
    </>
  );
}

import { ThemeProvider } from './context/ThemeContext';

export default function App() {
  return (
    <ThemeProvider>
      <BrowserRouter>
        <AuthProvider>
          <PwaInstallBanner />
          <AppRoutes />
        </AuthProvider>
      </BrowserRouter>
    </ThemeProvider>
  );
}
