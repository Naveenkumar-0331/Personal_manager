import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { sectionFor } from './sections';

export const SubNav: React.FC = () => {
  const section = sectionFor(useLocation().pathname);
  if (!section || section.tabs.length < 2) return null;

  return (
    <nav aria-label={`${section.label} screens`} className="flex flex-wrap gap-2 mb-6">
      {section.tabs.map((tab) => (
        <NavLink
          key={tab.to}
          to={tab.to}
          className={({ isActive }) =>
            `px-4 py-2 rounded-full border-[3px] border-ink dark:border-teal-300 text-sm font-extrabold ${
              isActive ? 'bg-ink text-white dark:bg-teal-300 dark:text-ink' : 'bg-white dark:bg-stone-900'
            }`
          }
        >
          {tab.label}
        </NavLink>
      ))}
    </nav>
  );
};
