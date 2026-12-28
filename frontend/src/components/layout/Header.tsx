import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { Sun, Moon, LogOut, User as UserIcon } from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { sections, sectionFor } from './sections';

export const Header: React.FC = () => {
  const { user, logout } = useAuth();
  const { setTheme, isDark } = useTheme();
  const navigate = useNavigate();
  const current = sectionFor(useLocation().pathname);

  return (
    <>
      <header className="sticky top-0 z-40 bg-cream/95 dark:bg-stone-950/95 backdrop-blur-md px-4 md:px-8 py-3 transition-colors duration-200">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          {/* Brand / Logo */}
          <div
            onClick={() => navigate('/today')}
            className="flex items-center gap-3 cursor-pointer group"
          >
          <span className="font-display text-3xl font-extrabold">
            Life<span className="text-teal-600 dark:text-teal-300">OS</span>
          </span>
          </div>

                  <nav aria-label="Main" className="toy hidden md:flex gap-1 p-1.5 rounded-full bg-white dark:bg-stone-900">
          {sections.map((s) => (
            <Link
              key={s.label}
              to={s.tabs[0].to}
              aria-current={current === s ? 'page' : undefined}
              className={`px-4 lg:px-6 py-2 rounded-full text-sm font-extrabold ${
                current === s ? 'bg-teal-600 text-white' : 'hover:bg-stone-100 dark:hover:bg-stone-800'
              }`}
            >
              {s.label}
            </Link>
          ))}
        </nav>

        {/* User Actions */}
          <div className="flex items-center gap-2 sm:gap-3">
            

            {/* Theme Switcher */}
            <button
              onClick={() => setTheme(isDark ? 'LIGHT' : 'DARK')}
              className="p-2 text-stone-600 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800 rounded-xl transition-colors"
              title="Toggle theme"
            >
              {isDark ? <Sun className="w-5 h-5 text-amber-400" /> : <Moon className="w-5 h-5 text-slate-700" />}
            </button>

            {/* User Profile Pill */}
            {user && (
              <div className="flex items-center gap-2 pl-2 border-l border-stone-200 dark:border-stone-800">
                <div
                  onClick={() => navigate('/more/settings')}
                  className="flex items-center gap-2.5 p-1.5 rounded-xl hover:bg-stone-100 dark:hover:bg-stone-800 cursor-pointer transition-colors"
                >
                  <div className="w-10 h-10 rounded-full bg-mint text-ink font-extrabold text-sm flex items-center justify-center border-[3px] border-ink">
                    {user.fullName ? user.fullName.charAt(0).toUpperCase() : <UserIcon className="w-4 h-4" />}
                  </div>
                  <div className="hidden xl:block text-left">
                    <p className="text-xs font-semibold text-stone-900 dark:text-stone-100 leading-tight">{user.fullName}</p>
                    <p className="text-[10px] text-stone-400 leading-tight truncate max-w-[120px]">{user.email}</p>
                  </div>
                </div>

                <button
                  onClick={logout}
                  className="p-2 text-stone-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/50 rounded-xl transition-colors"
                  title="Logout"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      
    </>
  );
};
