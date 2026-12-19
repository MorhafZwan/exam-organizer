import React, { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  GraduationCap, Home, Settings, Sun, Moon, ListChecks,
  LifeBuoy, Menu, X, TrendingUp, BarChart3, Timer, User, Library, Shield,Download
} from 'lucide-react';
import { THEME_KEY, materialProgress } from '../lib/helpers';

const ADMIN_KEY = import.meta.env.VITE_ADMIN_KEY || 'admin';
const AUTH_KEY = 'exam-assistant-admin-auth';

export default function Layout({ children, materials = [] }) {
  const location = useLocation();
  const [theme, setTheme] = useState(() => localStorage.getItem(THEME_KEY) || 'dark');
  const [menuOpen, setMenuOpen] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    localStorage.setItem(THEME_KEY, theme);
  }, [theme]);

  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    // إظهار زر لوحة التحكم فقط إذا كان المستخدم مطورًا (المفتاح محفوظ)
    const authed = localStorage.getItem(AUTH_KEY) === ADMIN_KEY;
    setIsAdmin(authed);
  }, [location.pathname]);

  const avg = materials.length
    ? Math.round(materials.reduce((s, m) => s + materialProgress(m), 0) / materials.length)
    : 0;

  const navItems = [
    { to: '/', icon: Home, label: 'الرئيسية' },
    { to: '/today', icon: ListChecks, label: 'اليوم' },
    { to: '/library', icon: Library, label: 'المكتبة' },
    { to: '/profile', icon: User, label: 'الملف الشخصي' },
    { to: '/analytics', icon: BarChart3, label: 'الإحصائيات' },
    { to: '/pomodoro', icon: Timer, label: 'بومودورو' },
     { to: '/download', icon: Download, label: 'تحميل التطبيق' },
    { to: '/support', icon: LifeBuoy, label: 'الدعم' },
    { to: '/settings', icon: Settings, label: 'الإعدادات' },
  ];

  const adminItem = { to: '/admin', icon: Shield, label: 'لوحة التحكم' };

  return (
    <div className="min-h-screen flex flex-col">
      <header className="sticky top-0 z-40 border-b border-[var(--card-border)] bg-[var(--bg-2)]/85 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto p-3 flex justify-between items-center gap-3">
          <Link to="/" className="flex gap-3 items-center min-w-0 group">
  <span className="w-11 h-11 rounded-2xl grid place-items-center btn primary !min-h-0 !p-0 shrink-0 transition-transform group-hover:scale-110 group-hover:rotate-3">
    <GraduationCap size={24} />
  </span>
            <span className="min-w-0">
              <b className="text-lg font-display block truncate">المساعد الامتحاني</b>
              <small className="block muted text-[10px] truncate">
                نظّم موادك، تابع تقدمك، واستعد لامتحاناتك بذكاء
              </small>
            </span>
          </Link>

          <nav className="hidden sm:flex gap-1.5 items-center flex-wrap">
            {navItems.map(({ to, icon: Icon, label }) => {
              const active = location.pathname === to;
              return (
                <Link
                  key={to}
                  to={to}
                  aria-label={label}
                  title={label}
                  className={`btn !p-2 !min-h-0 ${active ? 'primary' : 'ghost'}`}
                >
                  <Icon size={18} />
                </Link>
              );
            })}
            {isAdmin && (
              <Link
                to="/admin"
                aria-label="لوحة التحكم"
                title="لوحة التحكم"
                className={`btn !p-2 !min-h-0 ${location.pathname.startsWith('/admin') ? 'primary' : 'ghost'}`}
              >
                <Shield size={18} />
              </Link>
            )}
            <button
              onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
              className="btn ghost !p-2 !min-h-0"
              aria-label="تبديل الثيم"
              title={theme === 'dark' ? 'الوضع الفاتح' : 'الوضع الداكن'}
            >
              {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
            </button>
          </nav>

          <div className="flex sm:hidden gap-1.5 items-center">
            <button
              onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
              className="btn ghost !p-2 !min-h-0"
              aria-label="تبديل الثيم"
            >
              {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
            </button>
            <button
              onClick={() => setMenuOpen((v) => !v)}
              className="btn ghost !p-2 !min-h-0"
              aria-label="القائمة"
            >
              {menuOpen ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>
        </div>

        {materials.length > 0 && (
          <div className="max-w-7xl mx-auto px-3 pb-2 flex items-center gap-2 text-[11px] muted">
            <TrendingUp size={12} className="gold" />
            <span>التقدم العام</span>
            <div className="flex-1 track !h-1.5">
              <div className="fill" style={{ width: `${avg}%` }} />
            </div>
            <b className="gold font-mono">{avg}%</b>
          </div>
        )}

        {menuOpen && (
          <div className="sm:hidden border-t border-[var(--card-border)] bg-[var(--bg-2)]/95 backdrop-blur-xl">
            <div className="p-3 grid grid-cols-2 gap-2">
              {[...navItems, ...(isAdmin ? [adminItem] : [])].map(({ to, icon: Icon, label }) => {
                const active = location.pathname === to;
                return (
                  <Link
                    key={to}
                    to={to}
                    className={`btn ${active ? 'primary' : 'ghost'} text-sm`}
                  >
                    <Icon size={16} /> {label}
                  </Link>
                );
              })}
            </div>
          </div>
        )}
      </header>

      <main className="max-w-7xl w-full mx-auto p-4 sm:p-6 flex-1 relative z-10">
        {children}
      </main>

      <footer className="border-t border-[var(--card-border)] mt-auto relative z-0">
        <div className="max-w-7xl mx-auto p-5 flex flex-col sm:flex-row justify-between items-center gap-3 text-xs muted">
          <span className="font-display">المساعد الامتحاني © 2026</span>
          <div className="flex items-center gap-2">
            <Link
              to="/support"
              className="btn ghost !min-h-0 !py-1.5 !px-3 text-xs"
            >
              <LifeBuoy size={14} /> الدعم
            </Link>
            <a
              href="https://www.instagram.com/morhafzwan"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="إنستغرام"
              className="btn ghost !min-h-0 !p-2"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
                <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
              </svg>
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
