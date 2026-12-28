import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { sections, sectionFor } from './sections';

export const BottomNav: React.FC = () => {
  const current = sectionFor(useLocation().pathname);

  return (
    <nav aria-label="Main" className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white dark:bg-stone-900 border-t-[3px] border-ink dark:border-teal-300 px-2 py-2">
      <div className="flex items-center justify-around">
        {sections.map((s) => (
          <Link
            key={s.label}
            to={s.tabs[0].to}
            aria-current={current === s ? 'page' : undefined}
            className={`flex flex-col items-center gap-1 px-3 py-1.5 rounded-2xl text-[11px] font-extrabold ${
              current === s ? 'bg-teal-600 text-white' : 'text-stone-500 dark:text-stone-300'
            }`}
          >
            <s.icon className="w-5 h-5" />
            <span>{s.label}</span>
          </Link>
        ))}
      </div>
    </nav>
  );
};
