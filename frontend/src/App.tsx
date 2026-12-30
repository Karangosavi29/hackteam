import { lazy, Suspense } from 'react';
import { MotionConfig, motion } from 'framer-motion';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { useAuthStore } from '@/store/auth.store';
import Navbar from '@/components/layout/Navbar';
import { Skeleton } from '@/components/ui/skeleton';

const HomePage = lazy(() => import('@/pages/HomePage'));
const LoginPage = lazy(() => import('@/pages/auth/LoginPage'));
const RegisterPage = lazy(() => import('@/pages/auth/RegisterPage'));
const ProfilePage = lazy(() => import('@/pages/profile/ProfilePage'));
const EditProfilePage = lazy(() => import('@/pages/profile/EditProfilePage'));
const HackathonListPage = lazy(() => import('@/pages/hackathons/HackathonListPage'));
const HackathonDetailPage = lazy(() => import('@/pages/hackathons/HackathonDetailPage'));
const CreateHackathonPage = lazy(() => import('@/pages/hackathons/CreateHackathonPage'));
const TeamListPage = lazy(() => import('@/pages/teams/TeamListPage'));
const TeamDetailPage = lazy(() => import('@/pages/teams/TeamDetailPage'));
const TeamDashboardPage = lazy(() => import('@/pages/teams/TeamDashboardPage'));
const TeamTasksPage = lazy(() => import('@/pages/teams/TeamTasksPage'));
const TeamChatPage = lazy(() => import('@/pages/teams/TeamChatPage'));
const TeamAnalyticsPage = lazy(() => import('@/pages/teams/TeamAnalyticsPage'));
const CreateTeamPage = lazy(() => import('@/pages/teams/CreateTeamPage'));
const RequestsPage = lazy(() => import('@/pages/requests/RequestsPage'));
const MatchPage = lazy(() => import('@/pages/match/MatchPage'));

const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  return isAuthenticated ? <>{children}</> : <Navigate to="/login" replace />;
};

const GuestRoute = ({ children }: { children: React.ReactNode }) => {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  return !isAuthenticated ? <>{children}</> : <Navigate to="/" replace />;
};

export default function App() {
  const { pathname } = useLocation();

  return (
    <div className="min-h-screen bg-background">
      <MotionConfig reducedMotion="user">
      <Navbar />
      <div aria-hidden="true" className="progress fixed inset-x-0 top-0 z-[60] h-0.5 bg-gradient-to-r from-violet-600 to-cyan-300" />
      <main id="main" className="container mx-auto px-4 py-6">
        <motion.div key={pathname} initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ type: 'spring', stiffness: 220, damping: 28 }}>
        <Suspense fallback={<Skeleton className="h-64 w-full" aria-label="Loading page" />}>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/hackathons" element={<HackathonListPage />} />
          <Route path="/hackathons/:id" element={<HackathonDetailPage />} />
          <Route path="/teams" element={<TeamListPage />} />
          <Route path="/teams/:id" element={<TeamDetailPage />} />
          <Route path="/profile/:id" element={<ProfilePage />} />
          <Route path="/login" element={<GuestRoute><LoginPage /></GuestRoute>} />
          <Route path="/register" element={<GuestRoute><RegisterPage /></GuestRoute>} />
          <Route path="/profile" element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />
          <Route path="/profile/edit" element={<ProtectedRoute><EditProfilePage /></ProtectedRoute>} />
          <Route path="/hackathons/create" element={<ProtectedRoute><CreateHackathonPage /></ProtectedRoute>} />
          <Route path="/teams/create" element={<ProtectedRoute><CreateTeamPage /></ProtectedRoute>} />
          <Route path="/teams/:teamId/dashboard" element={<ProtectedRoute><TeamDashboardPage /></ProtectedRoute>} />
          <Route path="/teams/:teamId/tasks" element={<ProtectedRoute><TeamTasksPage /></ProtectedRoute>} />
          <Route path="/teams/:teamId/chat" element={<ProtectedRoute><TeamChatPage /></ProtectedRoute>} />
          <Route path="/teams/:teamId/analytics" element={<ProtectedRoute><TeamAnalyticsPage /></ProtectedRoute>} />
          <Route path="/requests" element={<ProtectedRoute><RequestsPage /></ProtectedRoute>} />
          <Route path="/match" element={<ProtectedRoute><MatchPage /></ProtectedRoute>} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        </Suspense>
        </motion.div>
      </main>
      </MotionConfig>
    </div>
  );
}