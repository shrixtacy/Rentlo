import React, { Suspense, lazy, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { SocketProvider } from './context/SocketContext';
import { ThemeProvider } from './context/ThemeContext';
import Layout from './components/layout/Layout';
import PwaInstallBanner from './components/layout/PwaInstallBanner';
import RentloPreloader from './components/ui/RentloPreloader';
import ErrorBoundary from './components/ui/ErrorBoundary';
import { PageSkeleton } from './components/ui/Skeleton';
import Spinner from './components/ui/Spinner';

const Home = lazy(() => import('./pages/Home'));
const Explore = lazy(() => import('./pages/Explore'));
const Rentals = lazy(() => import('./pages/Rentals'));
const Messages = lazy(() => import('./pages/Messages'));
const Leaderboard = lazy(() => import('./pages/Leaderboard'));
const Profile = lazy(() => import('./pages/Profile'));
const PublicProfile = lazy(() => import('./pages/PublicProfile'));
const Wallet = lazy(() => import('./pages/Wallet'));
const Notifications = lazy(() => import('./pages/Notifications'));
const Login = lazy(() => import('./pages/auth/Login'));
const Register = lazy(() => import('./pages/auth/Register'));
const Setup = lazy(() => import('./pages/auth/Setup'));
const CreateListing = lazy(() => import('./pages/listings/CreateListing'));
const ListingDetail = lazy(() => import('./pages/listings/ListingDetail'));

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

  // Prefetch primary tab chunks during idle time so switching tabs is instant (0ms chunk wait)
  useEffect(() => {
    if (!isAuthenticated) return;
    const prefetch = () => {
      import('./pages/Home');
      import('./pages/Explore');
      import('./pages/Rentals');
      import('./pages/Messages');
      import('./pages/Leaderboard');
      import('./pages/Profile');
      import('./pages/Wallet');
    };
    const id =
      typeof window.requestIdleCallback === 'function'
        ? window.requestIdleCallback(prefetch, { timeout: 1500 })
        : setTimeout(prefetch, 700);
    return () => {
      if (typeof window.cancelIdleCallback === 'function') window.cancelIdleCallback(id);
      else clearTimeout(id);
    };
  }, [isAuthenticated]);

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
    <ErrorBoundary>
      <RoutePersistence isAuthenticated={isAuthenticated} />
      <Suspense fallback={<PageSkeleton />}>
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
                  <Route path="/notifications" element={<Notifications />} />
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
      </Suspense>
    </ErrorBoundary>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <BrowserRouter>
        <AuthProvider>
          <RentloPreloader />
          <PwaInstallBanner />
          <AppRoutes />
        </AuthProvider>
      </BrowserRouter>
    </ThemeProvider>
  );
}
