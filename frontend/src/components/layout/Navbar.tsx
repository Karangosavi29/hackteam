import { motion } from 'framer-motion';
import { Link, NavLink, useNavigate, useLocation } from 'react-router-dom';
import { useAuthStore } from '@/store/auth.store';
import { Button } from '@/components/ui/button';
import { authApi } from '@/api/auth.api';
import { notificationApi } from '@/api/notification.api';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Users, Trophy, UserCheck, Sparkles, Bell, Inbox, Check, Menu, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

function timeAgo(dateStr: string) {
  const seconds = Math.floor((Date.now() - new Date(dateStr).getTime()) / 1000);
  if (seconds < 60) return 'Just now';
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes} minute${minutes > 1 ? 's' : ''} ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} hour${hours > 1 ? 's' : ''} ago`;
  const days = Math.floor(hours / 24);
  if (days === 1) return 'Yesterday';
  return `${days} days ago`;
}

function NotificationBell() {
  const [open, setOpen] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);
  const queryClient = useQueryClient();

  const { data } = useQuery({
    queryKey: ['notifications'],
    queryFn: () => notificationApi.getAll({ limit: 10 }),
    refetchInterval: 30000, // light polling — no websocket infra yet (that's Phase 6)
  });

  const notifications = data?.data?.notifications || [];
  const unreadCount = data?.data?.unreadCount || 0;

  const { mutate: markRead } = useMutation({
    mutationFn: (id: string) => notificationApi.markRead(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['notifications'] }),
  });

  const { mutate: markAllRead, isPending: isMarkingAll } = useMutation({
    mutationFn: () => notificationApi.markAllRead(),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['notifications'] }),
  });

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (panelRef.current && !panelRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div className="relative" ref={panelRef}>
      <button
        onClick={() => setOpen((o) => !o)}
        className="relative p-2 rounded-full hover:bg-white/10 transition-colors"
        aria-label="Notifications"
      >
        <Bell className="h-5 w-5 text-white/80" />
        {unreadCount > 0 && (
          <span className="absolute top-0.5 right-0.5 h-4 min-w-4 px-1 rounded-full bg-red-500 text-white text-[10px] font-bold flex items-center justify-center">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-80 max-w-[90vw] bg-white text-slate-800 rounded-lg border shadow-lg z-50">
          <div className="flex items-center justify-between px-4 py-3 border-b">
            <p className="font-semibold text-sm text-slate-700">Notifications</p>
            {unreadCount > 0 && (
              <button
                onClick={() => markAllRead()}
                disabled={isMarkingAll}
                className="text-xs text-violet-600 hover:underline flex items-center gap-1"
              >
                <Check className="h-3 w-3" /> Mark all as read
              </button>
            )}
          </div>

          <div className="max-h-96 overflow-y-auto">
            {notifications.length === 0 ? (
              <div className="text-center py-10 text-sm text-slate-400">
                <Bell className="h-8 w-8 mx-auto mb-2 opacity-30" />
                No notifications yet.
              </div>
            ) : (
              notifications.map((n) => (
                <button
                  key={n._id}
                  onClick={() => !n.isRead && markRead(n._id)}
                  className={`w-full text-left px-4 py-3 border-b last:border-b-0 hover:bg-slate-50 transition-colors ${
                    !n.isRead ? 'bg-violet-50/50' : ''
                  }`}
                >
                  <div className="flex items-start gap-2">
                    {!n.isRead && <span className="h-2 w-2 rounded-full bg-violet-600 mt-1.5 shrink-0" />}
                    <div className={n.isRead ? 'pl-4' : ''}>
                      <p className="text-sm text-slate-700 leading-snug">{n.message || n.title}</p>
                      <p className="text-xs text-slate-400 mt-0.5">{timeAgo(n.createdAt)}</p>
                    </div>
                  </div>
                </button>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default function Navbar() {
  const { isAuthenticated, user, logout } = useAuthStore();
  const navigate = useNavigate();

  const queryClient = useQueryClient();
  const { pathname } = useLocation();
  // Storing the path means the menu closes on any navigation
  const [menuPath, setMenuPath] = useState<string | null>(null);
  const menuOpen = menuPath === pathname;

  const handleLogout = async () => {
    try { await authApi.logout(); } catch { /* ignore */ }
    logout();
    queryClient.clear(); // don't show this user's cached data to the next one
    navigate('/login');
  };

  const links = [
    { to: '/hackathons', label: 'Hackathons', Icon: Trophy },
    { to: '/teams', label: 'Teams', Icon: Users },
    ...(isAuthenticated
      ? [
          { to: '/match', label: 'Match', Icon: UserCheck },
          { to: '/requests', label: 'Requests', Icon: Inbox },
        ]
      : []),
  ];

  const navLinks = links.map(({ to, label, Icon }) => (
    <NavLink
      key={to}
      to={to}
      className={({ isActive }) =>
        `relative flex items-center gap-2 rounded-md px-3 py-2 transition-colors hover:bg-white/10 hover:text-white ${
          isActive ? 'bg-white/10 text-cyan-300' : ''
        }`
      }
    >
      {({ isActive }) => (
        <>
          <Icon className="h-4 w-4" aria-hidden="true" /> {label}
          {isActive && <motion.span layoutId="nav-line" className="absolute inset-x-3 -bottom-0.5 h-0.5 rounded bg-cyan-300" />}
        </>
      )}
    </NavLink>
  ));

  return (
    <nav className="sticky top-0 z-50 border-b border-white/10 bg-[#0b0a1f] text-white">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-2 font-extrabold text-xl tracking-tight">
          <Sparkles className="h-5 w-5 text-cyan-300" aria-hidden="true" />
          HackTeam
        </Link>

        {/* Nav Links */}
        <div className="hidden md:flex items-center gap-1 text-sm font-medium text-white/70">
          {navLinks}
        </div>

        {/* Auth */}
        <div className="flex items-center gap-2 sm:gap-3">
          {isAuthenticated ? (
            <>
              <NotificationBell />
              <Link to="/profile" aria-label="Your profile">
                <div className="flex items-center gap-2 text-sm font-medium text-white/80 hover:text-cyan-300 transition-colors">
                  <div className="h-8 w-8 rounded-full bg-violet-100 flex items-center justify-center text-violet-700 font-bold text-xs">
                    {user?.name?.charAt(0).toUpperCase()}
                  </div>
                  <span className="hidden lg:inline max-w-32 truncate">{user?.name}</span>
                </div>
              </Link>
              <Button variant="outline" size="sm" onClick={handleLogout} className="rounded-full border-white/25 bg-transparent text-white hover:bg-white/10 hover:text-white">
                Logout
              </Button>
            </>
          ) : (
            <>
              <Link to="/login">
                <Button variant="ghost" size="sm" className="rounded-full text-white hover:bg-white/10 hover:text-white">Login</Button>
              </Link>
              <Link to="/register">
                <Button size="sm" className="rounded-full bg-violet-600 px-4 hover:bg-violet-700">
                  Sign Up
                </Button>
              </Link>
            </>
          )}
          <button
            type="button"
            className="md:hidden p-2 rounded-md hover:bg-white/10"
            onClick={() => setMenuPath(menuOpen ? null : pathname)}
            aria-expanded={menuOpen}
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
          >
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {menuOpen && (
        <div className="md:hidden border-t border-white/10 px-4 py-2 flex flex-col gap-1 text-sm font-medium text-white/70">
          {navLinks}
        </div>
      )}
    </nav>
  );
}