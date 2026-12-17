import React, { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { GraduationCap, Home, Settings, Sun, Moon, ListChecks } from 'lucide-react';
import { THEME_KEY } from '../lib/helpers';

export default function Layout({ children }) {
  const location = useLocation();
  const [theme, setTheme] = useState(() => localStorage.getItem(THEME_KEY) || 'dark');

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    localStorage.setItem(THEME_KEY, theme);
  }, [theme]);

  const navItems = [
    { to: '/', icon: Home, label: 'الرئيسية' },
    { to: '/today', icon: ListChecks, label: 'اليوم' },
    { to: '/settings', icon: Settings, label: 'الإعدادات' },
  ];

  return (
    <div className="min-h-screen flex flex-col">
      <header className="sticky top-0 z-30 border-b border-white/10 bg-[var(--bg-2)]/80 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto p-3 flex justify-between items-center gap-3">
          <Link to="/" className="flex gap-3 items-center min-w-0">
            <span className="w-11 h-11 rounded-2xl grid place-items-center btn primary !min-h-0 !p-0 shrink-0">
              <GraduationCap size={24} />
            </span>
            <span className="min-w-0">
              <b className="text-lg font-display block truncate">المساعد الامتحاني</b>
              <small className="block muted text-[10px] truncate">
                نظّم موادك، تابع تقدمك، واستعد لامتحاناتك بذكاء
              </small>
            </span>
          </Link>
          <nav className="flex gap-1.5 items-center">
            {navItems.map(({ to, icon: Icon, label }) => {
              const active = location.pathname === to;
              return (
                <Link
                  key={to}
                  to={to}
                  aria-label={label}
                  className={`btn !p-2 !min-h-0 ${
                    active ? 'primary' : 'ghost'
                  }`}
                >
                  <Icon size={18} />
                </Link>
              );
            })}
            <button
              onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
              className="btn ghost !p-2 !min-h-0"
              aria-label="تبديل الثيم"
              title={theme === 'dark' ? 'الوضع الفاتح' : 'الوضع الداكن'}
            >
              {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
            </button>
          </nav>
        </div>
      </header>

      <main className="max-w-7xl w-full mx-auto p-4 sm:p-6 flex-1">{children}</main>

      <footer className="border-t border-white/10 mt-auto">
        <div className="max-w-7xl mx-auto p-5 flex justify-between items-center gap-3 text-xs muted">
          <span>المساعد الامتحاني © 2026</span>
          <a
            className="hover:text-[var(--gold)] transition-colors"
            href="https://www.instagram.com/morhafzwan"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="إنستغرام المالك"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
              <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
              <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
            </svg>
          </a>
        </div>
      </footer>
    </div>
  );
}
