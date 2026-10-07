import React from 'react';
import { NavLink } from 'react-router-dom';
import { CalendarCheck, CheckSquare, Repeat, Wallet, MoreHorizontal } from 'lucide-react';

export const BottomNav: React.FC = () => {
  const navItems = [
    { to: '/today', label: 'Today', icon: CalendarCheck },
    { to: '/tasks', label: 'Tasks', icon: CheckSquare },
    { to: '/habits', label: 'Habits', icon: Repeat },
    { to: '/finance', label: 'Finance', icon: Wallet },
    { to: '/more', label: 'More', icon: MoreHorizontal },
  ];

  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 dark:bg-stone-900/95 backdrop-blur-md border-t border-stone-200/80 dark:border-stone-800 px-2 py-2">
      <div className="flex items-center justify-around">
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) =>
              `flex flex-col items-center gap-1 px-3 py-1.5 rounded-xl transition-all duration-200 ${
                isActive
                  ? 'text-teal-600 dark:text-teal-400 font-bold scale-105'
                  : 'text-stone-400 hover:text-stone-600 dark:hover:text-stone-300 font-medium'
              }`
            }
          >
            <item.icon className="w-5 h-5" />
            <span className="text-[10px] tracking-tight">{item.label}</span>
          </NavLink>
        ))}
      </div>
    </nav>
  );
};
