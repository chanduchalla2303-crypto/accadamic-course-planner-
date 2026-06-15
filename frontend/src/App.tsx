
import { FormEvent, useEffect, useMemo, useRef, useState } from 'react';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import Courses from './components/Courses';
import Students from './components/Students';
import Enrollments from './components/Enrollments';
import Schedule from './components/Schedule';
import Departments from './components/Departments';
import Instructors from './components/Instructors';
import { AmbientBackground, PremiumCursor, RevealText } from './components/Motion';
import { usePremiumInteractions } from './lib/motion';
import heroImage from './assets/hero.png';
import {
  AlertCircle,
  Bell,
  BookOpen,
  CheckCircle,
  Clock,
  Database,
  GraduationCap,
  LogOut,
  Mail,
  Menu,
  Moon,
  Search,
  Server,
  ShieldCheck,
  Sun,
  UserPlus,
  Users,
  X,
} from 'lucide-react';

type Page = 'dashboard' | 'courses' | 'students' | 'enrollments' | 'schedule' | 'departments' | 'instructors';
type AuthRole = 'user' | 'admin';
type AuthMode = 'login' | 'register';

type Account = {
  id: string;
  name: string;
  email: string;
  password: string;
  role: AuthRole;
  createdAt: string;
};

type AuthUser = Omit<Account, 'password'>;
type ThemeMode = 'light' | 'dark';

type Notification = {
  id: string;
  title: string;
  message: string;
  time: string;
  type: 'success' | 'warning' | 'info';
  unread: boolean;
};

type ServiceStatus = {
  id: 'spring' | 'fastapi' | 'node';
  label: string;
  url: string;
  state: 'checking' | 'online' | 'offline';
  detail: string;
};

const PAGE_LABELS: Record<Page, string> = {
  dashboard: 'Dashboard',
  courses: 'Courses',
  students: 'Students',
  enrollments: 'Enrollments',
  schedule: 'Schedule',
  departments: 'Departments',
  instructors: 'Instructors',
};

const ACCOUNT_STORAGE_KEY = 'academic-planner-accounts';
const SESSION_STORAGE_KEY = 'academic-planner-session';
const AUTH_TOKEN_STORAGE_KEY = 'academic-planner-auth-token';
const THEME_STORAGE_KEY = 'academic-planner-theme';
const SPRING_API_BASE = 'http://localhost:8002/api';

type BackendStudent = {
  id?: number;
  name?: string;
  email?: string;
  role?: string;
  department?: string;
  currentSemester?: number;
};

type BackendAuthResponse = {
  message?: string;
  token?: string;
  student?: BackendStudent;
  role?: 'USER' | 'ADMIN' | string;
};

const starterAccounts: Account[] = [
  {
    id: 'account-admin-demo',
    name: 'Admin Officer',
    email: 'admin@klu.edu',
    password: 'admin123',
    role: 'admin',
    createdAt: '2025-07-01T00:00:00Z',
  },
  {
    id: 'account-user-demo',
    name: 'Student User',
    email: 'student@klu.edu',
    password: 'user123',
    role: 'user',
    createdAt: '2025-07-01T00:00:00Z',
  },
];

const notificationsSeed: Notification[] = [
  {
    id: 'notif-1',
    title: 'Mathematical Data Science added',
    message: 'BTECH-DS360 is active with DS batch enrollments and lab slots.',
    time: 'Just now',
    type: 'success',
    unread: true,
  },
  {
    id: 'notif-2',
    title: 'KL 2025 batch updated',
    message: 'Student records now include a 150 member intake across departments.',
    time: '12 min ago',
    type: 'info',
    unread: true,
  },
  {
    id: 'notif-3',
    title: 'Schedule review pending',
    message: 'Two Friday lab slots are ready for admin verification.',
    time: 'Today',
    type: 'warning',
    unread: false,
  },
];

const serviceChecks: ServiceStatus[] = [
  {
    id: 'spring',
    label: 'Spring Boot',
    url: 'http://localhost:8002/api/health',
    state: 'checking',
    detail: 'Checking Java API',
  },
  {
    id: 'fastapi',
    label: 'FastAPI',
    url: 'http://localhost:8005/health',
    state: 'checking',
    detail: 'Checking Python gateway',
  },
  {
    id: 'node',
    label: 'Node API',
    url: 'http://localhost:8010/health',
    state: 'checking',
    detail: 'Checking Mongo API',
  },
];

const readAccounts = () => {
  const stored = localStorage.getItem(ACCOUNT_STORAGE_KEY);
  if (!stored) {
    localStorage.setItem(ACCOUNT_STORAGE_KEY, JSON.stringify(starterAccounts));
    return starterAccounts;
  }

  try {
    const parsed = JSON.parse(stored) as Account[];
    return parsed.length > 0 ? parsed : starterAccounts;
  } catch {
    localStorage.setItem(ACCOUNT_STORAGE_KEY, JSON.stringify(starterAccounts));
    return starterAccounts;
  }
};

const toSessionUser = (account: Account): AuthUser => ({
  id: account.id,
  name: account.name,
  email: account.email,
  role: account.role,
  createdAt: account.createdAt,
});

const toBackendSessionUser = (student: BackendStudent, fallbackEmail: string, fallbackName = 'Student User', role: AuthRole = 'user'): AuthUser => ({
  id: student.id ? `student-${student.id}` : `student-${Date.now()}`,
  name: student.name || fallbackName,
  email: student.email || fallbackEmail,
  role,
  createdAt: new Date().toISOString(),
});

function AuthScreen({ onAuth }: { onAuth: (user: AuthUser) => void }) {
  const [mode, setMode] = useState<AuthMode>('login');
  const [role, setRole] = useState<AuthRole>('user');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const title = mode === 'login' ? 'Sign in' : 'Create account';
  const roleLabel = role === 'admin' ? 'Admin' : 'User';

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setMessage('');

    const cleanEmail = email.trim().toLowerCase();
    const cleanName = name.trim();

    if (!cleanEmail || !password) {
      setMessage('Enter email and password.');
      return;
    }

    if (role === 'user' || role === 'admin') {
      if (mode === 'register' && (!cleanName || password.length < 6)) {
        setMessage('Enter name, email and a password with at least 6 characters.');
        return;
      }

      setIsSubmitting(true);
      try {
        const response = await fetch(`${SPRING_API_BASE}/auth/${mode === 'login' ? 'login' : 'signup'}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(mode === 'login'
            ? { email: cleanEmail, password }
            : { name: cleanName, email: cleanEmail, password, role: role.toUpperCase(), department: role === 'admin' ? 'Academic Affairs' : 'CSE', currentSemester: 1 }),
        });
        const payload = await response.json().catch(() => ({} as BackendAuthResponse));

        if (!response.ok) {
          throw new Error(payload.message || `HTTP ${response.status}`);
        }

        const backendRole: AuthRole = payload.role === 'ADMIN' || payload.student?.role === 'ADMIN' ? 'admin' : 'user';
        if (backendRole !== role) {
          throw new Error(`This account is registered as ${backendRole}. Select the matching portal.`);
        }

        const sessionUser = toBackendSessionUser(payload.student || {}, cleanEmail, cleanName || roleLabel, backendRole);
        localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(sessionUser));
        if (payload.token) {
          localStorage.setItem(AUTH_TOKEN_STORAGE_KEY, payload.token);
        }
        onAuth(sessionUser);
      } catch (error) {
        const reason = error instanceof Error ? error.message : 'Server not reachable';
        setMessage(`Spring Boot ${mode === 'login' ? 'login' : 'signup'} failed: ${reason}.`);
      } finally {
        setIsSubmitting(false);
      }
      return;
    }

    const accounts = readAccounts();

    if (mode === 'register') {
      if (!cleanName || !cleanEmail || password.length < 6) {
        setMessage('Enter name, email and a password with at least 6 characters.');
        return;
      }

      if (accounts.some(account => account.email.toLowerCase() === cleanEmail && account.role === role)) {
        setMessage(`${roleLabel} account already exists for this email.`);
        return;
      }

      const account: Account = {
        id: `account-${Date.now()}`,
        name: cleanName,
        email: cleanEmail,
        password,
        role,
        createdAt: new Date().toISOString(),
      };
      localStorage.setItem(ACCOUNT_STORAGE_KEY, JSON.stringify([...accounts, account]));
      const sessionUser = toSessionUser(account);
      localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(sessionUser));
      onAuth(sessionUser);
      return;
    }

    const account = accounts.find(item =>
      item.email.toLowerCase() === cleanEmail && item.password === password && item.role === role
    );

    if (!account) {
      setMessage(`No matching ${roleLabel.toLowerCase()} login found. Create an account or use the correct role.`);
      return;
    }

    const sessionUser = toSessionUser(account);
    localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(sessionUser));
    onAuth(sessionUser);
  };

  return (
    <div className="auth-cinema min-h-screen grid lg:grid-cols-[1.05fr_0.95fr]">
      <AmbientBackground variant="auth" />
      <section className="auth-story-panel hidden lg:flex flex-col justify-between text-white p-10">
        <div>
          <div className="cinematic-logo inline-flex h-11 w-11 items-center justify-center rounded-xl bg-sky-500 font-bold">AD</div>
          <p className="eyebrow mt-8 text-sky-200">Unified academic intelligence</p>
          <h1 className="cinematic-title mt-3 max-w-xl text-4xl font-extrabold leading-tight">
            <RevealText text="Academic Course Planning System" />
          </h1>
          <p className="mt-4 max-w-lg text-sm leading-6 text-slate-300">
            Manage KL-style 2025 batches, courses, facilities, schedules and enrollments from one focused dashboard.
          </p>
        </div>

        <div className="auth-visual-stage" aria-hidden="true">
          <img className="auth-visual" src={heroImage} alt="" />
          <div className="auth-signal-card auth-signal-one">
            <span className="signal-dot" />
            <p>150 records synced</p>
          </div>
          <div className="auth-signal-card auth-signal-two">
            <span className="signal-wave" />
            <p>Live schedule health</p>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-3">
          {[
            { icon: GraduationCap, label: '150 Students' },
            { icon: BookOpen, label: '14 Courses' },
            { icon: ShieldCheck, label: 'Admin Access' },
          ].map(item => (
            <div key={item.label} className="auth-metric rounded-xl border border-white/10 bg-white/5 p-4">
              <item.icon size={20} className="text-sky-300" />
              <p className="mt-3 text-sm font-semibold">{item.label}</p>
            </div>
          ))}
        </div>
      </section>

      <main className="auth-form-stage flex items-center justify-center p-6">
        <div className="auth-card w-full max-w-md rounded-2xl border border-slate-100 bg-white p-6 shadow-xl shadow-slate-200/70 animate-fade-in">
          <span className="auth-card-glow" aria-hidden="true" />
          <div className="segmented-control flex rounded-xl border border-slate-200 bg-slate-50 p-1">
            {(['user', 'admin'] as AuthRole[]).map(item => (
              <button
                key={item}
                type="button"
                onClick={() => setRole(item)}
                className={`magnetic-target flex-1 rounded-lg px-3 py-2 text-sm font-semibold transition-colors ${role === item ? 'is-active bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
              >
                {item === 'admin' ? 'Admin Login' : 'User Login'}
              </button>
            ))}
          </div>

          <div className="mt-6">
            <p className="text-xs font-semibold uppercase tracking-wide text-sky-600">{roleLabel} Portal</p>
            <h2 className="mt-1 text-2xl font-bold text-slate-900">{title}</h2>
          </div>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            {mode === 'register' && (
              <div>
                <label className="form-label">Full Name</label>
                <div className="relative">
                  <Users size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input value={name} onChange={event => setName(event.target.value)} className="input-field w-full pl-9" placeholder="Your name" />
                </div>
              </div>
            )}

            <div>
              <label className="form-label">Email</label>
              <div className="relative">
                <Mail size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input type="email" value={email} onChange={event => setEmail(event.target.value)} className="input-field w-full pl-9" placeholder="name@college.edu" />
              </div>
            </div>

            <div>
              <label className="form-label">Password</label>
              <input type="password" value={password} onChange={event => setPassword(event.target.value)} className="input-field w-full" placeholder={mode === 'login' ? 'Enter password' : 'Minimum 6 characters'} />
            </div>

            {message && (
              <div className="rounded-xl border border-rose-100 bg-rose-50 px-3 py-2 text-sm text-rose-600">
                {message}
              </div>
            )}

            <button type="submit" disabled={isSubmitting} className="btn-primary flex w-full items-center justify-center gap-2 disabled:cursor-not-allowed disabled:opacity-70">
              {mode === 'register' ? <UserPlus size={16} /> : <ShieldCheck size={16} />}
              {isSubmitting ? <span className="loading-label">Connecting<span /></span> : mode === 'register' ? `Create ${roleLabel} Account` : `Login as ${roleLabel}`}
            </button>
          </form>

          <div className="mt-5 flex items-center justify-between text-sm">
            <button
              type="button"
              onClick={() => {
                setMode(mode === 'login' ? 'register' : 'login');
                setMessage('');
              }}
              className="font-semibold text-sky-600 hover:text-sky-700"
            >
              {mode === 'login' ? 'Create new account' : 'Back to login'}
            </button>
            <p className="text-xs text-slate-400">Use your campus email and password to sign in.</p>
          </div>
        </div>
      </main>
    </div>
  );
}

export default function App() {
  usePremiumInteractions();
  const [page, setPage] = useState<Page>('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [booting, setBooting] = useState(true);
  const [theme, setTheme] = useState<ThemeMode>(() => {
    const stored = localStorage.getItem(THEME_STORAGE_KEY);
    return stored === 'dark' ? 'dark' : 'light';
  });
  const [currentUser, setCurrentUser] = useState<AuthUser | null>(() => {
    const stored = localStorage.getItem(SESSION_STORAGE_KEY);
    if (!stored) return null;

    try {
      return JSON.parse(stored) as AuthUser;
    } catch {
      localStorage.removeItem(SESSION_STORAGE_KEY);
      return null;
    }
  });
  const [notifications, setNotifications] = useState<Notification[]>(notificationsSeed);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [services, setServices] = useState<ServiceStatus[]>(serviceChecks);
  const notificationRef = useRef<HTMLDivElement | null>(null);

  const unreadCount = useMemo(
    () => notifications.filter(notification => notification.unread).length,
    [notifications],
  );

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem(THEME_STORAGE_KEY, theme);
  }, [theme]);

  useEffect(() => {
    const timer = window.setTimeout(() => setBooting(false), 720);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    const handleClick = (event: MouseEvent) => {
      if (!notificationRef.current?.contains(event.target as Node)) {
        setNotificationsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  useEffect(() => {
    let cancelled = false;

    const checkServices = async () => {
      const results = await Promise.all(serviceChecks.map(async service => {
        try {
          const response = await fetch(service.url, { cache: 'no-store' });
          if (!response.ok) throw new Error(`HTTP ${response.status}`);
          const payload = await response.json().catch(() => ({}));
          const database = typeof payload.database === 'string' ? `, DB ${payload.database}` : '';
          return {
            ...service,
            state: 'online' as const,
            detail: `${payload.status || 'healthy'}${database}`,
          };
        } catch {
          return {
            ...service,
            state: 'offline' as const,
            detail: 'Not reachable',
          };
        }
      }));

      if (!cancelled) setServices(results);
    };

    checkServices();
    const timer = window.setInterval(checkServices, 15000);
    return () => {
      cancelled = true;
      window.clearInterval(timer);
    };
  }, []);

  const markAllNotificationsRead = () => {
    setNotifications(items => items.map(item => ({ ...item, unread: false })));
  };

  const handleNotificationToggle = () => {
    setNotificationsOpen(open => {
      const nextOpen = !open;
      if (nextOpen) markAllNotificationsRead();
      return nextOpen;
    });
  };

  const handleLogout = () => {
    localStorage.removeItem(SESSION_STORAGE_KEY);
    localStorage.removeItem(AUTH_TOKEN_STORAGE_KEY);
    setCurrentUser(null);
    setPage('dashboard');
    setNotificationsOpen(false);
  };

  const toggleTheme = () => {
    setTheme(current => current === 'dark' ? 'light' : 'dark');
  };

  if (!currentUser) {
    return (
      <>
        <PremiumCursor />
        {booting && <BootLoader />}
        <AuthScreen onAuth={setCurrentUser} />
      </>
    );
  }

  const renderPage = () => {
    switch (page) {
      case 'dashboard': return <Dashboard role={currentUser.role} />;
      case 'courses': return <Courses role={currentUser.role} />;
      case 'students': return <Students />;
      case 'enrollments': return <Enrollments />;
      case 'schedule': return <Schedule />;
      case 'departments': return <Departments />;
      case 'instructors': return <Instructors />;
    }
  };

  return (
    <div className="app-stage min-h-screen flex">
      <PremiumCursor />
      <AmbientBackground />
      {booting && <BootLoader />}
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="mobile-scrim fixed inset-0 z-30 bg-slate-900/50 backdrop-blur-sm lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <div className={`fixed lg:sticky top-0 left-0 h-screen z-40 lg:z-auto transition-transform duration-300 ease-in-out ${sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}>
        <Sidebar
          role={currentUser.role}
          currentPage={page}
          onNavigate={(p) => { setPage(p); setSidebarOpen(false); }}
        />
      </div>

      {/* Main content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top bar */}
        <header className="topbar-cinematic sticky top-0 z-20 bg-white/80 backdrop-blur-md border-b border-slate-100 px-6 py-3 flex items-center gap-4">
          <button
            className="icon-button lg:hidden p-2 rounded-xl text-slate-500 hover:bg-slate-100 transition-colors"
            onClick={() => setSidebarOpen(!sidebarOpen)}
          >
            {sidebarOpen ? <X size={18} /> : <Menu size={18} />}
          </button>

          <div>
            <h1 className="text-sm font-bold text-slate-800 leading-none">{PAGE_LABELS[page]}</h1>
            <p className="text-xs text-slate-400 mt-0.5">Academic Course Planning System</p>
          </div>

          <div className="flex-1" />

          <div className="relative hidden sm:block">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Quick search..."
              className="input-field topbar-search bg-slate-100 text-sm text-slate-700 pl-8 pr-4 py-1.5 rounded-xl focus:outline-none transition-all w-48 focus:w-64"
            />
          </div>

          <button
            onClick={toggleTheme}
            className="theme-toggle icon-button p-2 rounded-xl text-slate-500 hover:bg-slate-100 transition-colors"
            aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
            title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
          >
            {theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}
          </button>

          <div className="hidden xl:flex items-center gap-2">
            {services.map(service => {
              const online = service.state === 'online';
              const Icon = service.id === 'spring' ? Server : Database;
              return (
                <div
                  key={service.id}
                  title={`${service.label}: ${service.detail}`}
                  className={`service-pill flex items-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                    online
                      ? 'border-emerald-100 bg-emerald-50 text-emerald-700'
                      : service.state === 'checking'
                        ? 'border-sky-100 bg-sky-50 text-sky-700'
                        : 'border-rose-100 bg-rose-50 text-rose-700'
                  }`}
                >
                  <Icon size={13} />
                  <span>{service.label}</span>
                  <span className={`h-1.5 w-1.5 rounded-full ${online ? 'bg-emerald-500' : service.state === 'checking' ? 'bg-sky-500' : 'bg-rose-500'}`} />
                </div>
              );
            })}
          </div>

          <div className="relative" ref={notificationRef}>
            <button
              onClick={handleNotificationToggle}
              className={`icon-button relative p-2 rounded-xl transition-colors ${notificationsOpen ? 'bg-sky-50 text-sky-600' : 'text-slate-500 hover:bg-slate-100'}`}
              aria-label="Open notifications"
            >
              <Bell size={17} />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 min-w-5 h-5 rounded-full bg-rose-500 px-1 text-[10px] font-bold leading-5 text-white">
                  {unreadCount}
                </span>
              )}
            </button>

            {notificationsOpen && (
              <div className="notification-panel absolute right-0 top-11 z-50 w-[min(22rem,calc(100vw-2rem))] overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-xl shadow-slate-200 animate-fade-in">
                <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
                  <div>
                    <h2 className="text-sm font-bold text-slate-800">Notifications</h2>
                    <p className="text-xs text-slate-400">{notifications.length} campus updates</p>
                  </div>
                  <button onClick={markAllNotificationsRead} className="text-xs font-semibold text-sky-600 hover:text-sky-700">
                    Mark read
                  </button>
                </div>
                <div className="max-h-80 overflow-auto">
                  {notifications.map(notification => {
                    const Icon = notification.type === 'success' ? CheckCircle : notification.type === 'warning' ? AlertCircle : Clock;
                    const color = notification.type === 'success' ? 'text-emerald-500 bg-emerald-50' : notification.type === 'warning' ? 'text-amber-500 bg-amber-50' : 'text-sky-500 bg-sky-50';

                    return (
                      <div key={notification.id} className="notification-item flex gap-3 border-b border-slate-50 px-4 py-3 last:border-b-0 hover:bg-slate-50">
                        <div className={`mt-0.5 flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-xl ${color}`}>
                          <Icon size={16} />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2">
                            <p className="truncate text-sm font-semibold text-slate-800">{notification.title}</p>
                            {notification.unread && <span className="h-2 w-2 flex-shrink-0 rounded-full bg-rose-500" />}
                          </div>
                          <p className="mt-0.5 text-xs leading-5 text-slate-500">{notification.message}</p>
                          <p className="mt-1 text-[11px] font-medium text-slate-400">{notification.time}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          <div className="hidden sm:block text-right">
            <p className="text-xs font-bold leading-none text-slate-700">{currentUser.name}</p>
            <p className="mt-0.5 text-[11px] capitalize text-slate-400">{currentUser.role}</p>
          </div>

          <button
            onClick={handleLogout}
            className="icon-button p-2 rounded-xl text-slate-500 hover:bg-rose-50 hover:text-rose-500 transition-colors"
            aria-label="Logout"
          >
            <LogOut size={17} />
          </button>

          <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-sky-500 to-blue-600 flex items-center justify-center text-white text-xs font-bold">
            {currentUser.role === 'admin' ? 'AD' : 'US'}
          </div>
        </header>

        {/* Page content */}
        <main key={page} data-page={page} className="cinematic-content flex-1 p-6 overflow-auto animate-page-in">
          {renderPage()}
        </main>
      </div>
    </div>
  );
}

function BootLoader() {
  return (
    <div className="boot-loader" role="status" aria-live="polite" aria-label="Loading application">
      <div className="boot-card">
        <div className="boot-mark">
          <GraduationCap size={24} />
        </div>
        <div>
          <p className="boot-kicker">Academic OS</p>
          <p className="boot-title">Preparing your workspace</p>
        </div>
        <div className="boot-progress">
          <span />
        </div>
        <div className="boot-loader-lines" aria-hidden="true">
          <span />
          <span />
          <span />
        </div>
      </div>
    </div>
  );
}
