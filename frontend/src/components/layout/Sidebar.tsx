import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  CalendarCheck,
  CheckSquare,
  Repeat,
  Target,
  FolderKanban,
  Award,
  Wallet,
  HeartPulse,
  GraduationCap,
  NotebookPen,
  Calendar,
  ShoppingBag,
  BarChart3,
  Settings,
} from 'lucide-react';

export const Sidebar: React.FC = () => {
  const mainNav = [
    { to: '/today', label: 'Today Command Center', icon: CalendarCheck },
    { to: '/tasks', label: 'Tasks', icon: CheckSquare },
    { to: '/habits', label: 'Habits', icon: Repeat },
    { to: '/goals', label: 'Goals', icon: Target },
    { to: '/projects', label: 'Projects', icon: FolderKanban },
    { to: '/rewards', label: 'Rewards', icon: Award },
    { to: '/finance', label: 'Finance', icon: Wallet },
  ];

  const secondaryNav = [
    { to: '/health', label: 'Health & Wellness', icon: HeartPulse },
    { to: '/education', label: 'Education & Learning', icon: GraduationCap },
    { to: '/reviews', label: 'Daily & Weekly Reviews', icon: NotebookPen },
    { to: '/more/bucket-list', label: 'Bucket List', icon: ShoppingBag },
    { to: '/more/calendar', label: 'Calendar', icon: Calendar },
    { to: '/more/insights', label: 'Insights', icon: BarChart3 },
    { to: '/more/settings', label: 'Settings', icon: Settings },
  ];

  return (
    <aside className="hidden md:flex flex-col w-64 bg-white dark:bg-stone-900 border-r border-stone-200/80 dark:border-stone-800 min-h-[calc(100vh-61px)] p-4 shrink-0 transition-colors duration-200">
      <div className="space-y-6">
        <div>
          <p className="px-3 text-[10px] font-bold text-stone-400 uppercase tracking-wider mb-2">
            Productivity & Tasks
          </p>
          <nav className="space-y-1">
            {mainNav.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3.5 py-2.5 rounded-xl font-medium text-sm transition-all duration-150 ${
                    isActive
                      ? 'bg-teal-50 dark:bg-teal-950/60 text-teal-700 dark:text-teal-300 font-semibold shadow-sm'
                      : 'text-stone-600 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800'
                  }`
                }
              >
                <item.icon className="w-4 h-4" />
                <span>{item.label}</span>
              </NavLink>
            ))}
          </nav>
        </div>

        <div>
          <p className="px-3 text-[10px] font-bold text-stone-400 uppercase tracking-wider mb-2">
            Life Platform
          </p>
          <nav className="space-y-1">
            {secondaryNav.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3.5 py-2.5 rounded-xl font-medium text-sm transition-all duration-150 ${
                    isActive
                      ? 'bg-teal-50 dark:bg-teal-950/60 text-teal-700 dark:text-teal-300 font-semibold shadow-sm'
                      : 'text-stone-600 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800'
                  }`
                }
              >
                <item.icon className="w-4 h-4 text-stone-400" />
                <span>{item.label}</span>
              </NavLink>
            ))}
          </nav>
        </div>
      </div>
    </aside>
  );
};
