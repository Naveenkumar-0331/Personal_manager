import React from 'react';
import { Category, Priority, TaskStatus, GoalHorizon, BucketListStatus } from '../../types';

interface BadgeProps {
  label?: string;
  category?: Category;
  priority?: Priority;
  status?: TaskStatus | BucketListStatus;
  horizon?: GoalHorizon;
  size?: 'sm' | 'md';
}

export const Badge: React.FC<BadgeProps> = ({ label, category, priority, status, horizon, size = 'md' }) => {
  let text = label || '';
  let colorStyle = 'bg-stone-100 text-stone-700 dark:bg-stone-800 dark:text-stone-300';

  if (category) {
    text = category;
    switch (category) {
      case 'WORK':
        colorStyle = 'bg-blue-50 text-blue-700 border border-blue-200/60 dark:bg-blue-950/50 dark:text-blue-300 dark:border-blue-900';
        break;
      case 'STUDY':
        colorStyle = 'bg-indigo-50 text-indigo-700 border border-indigo-200/60 dark:bg-indigo-950/50 dark:text-indigo-300 dark:border-indigo-900';
        break;
      case 'PERSONAL':
        colorStyle = 'bg-amber-50 text-amber-700 border border-amber-200/60 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-900';
        break;
      case 'HEALTH':
        colorStyle = 'bg-emerald-50 text-emerald-700 border border-emerald-200/60 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-900';
        break;
      case 'FINANCE':
        colorStyle = 'bg-teal-50 text-teal-700 border border-teal-200/60 dark:bg-teal-950/50 dark:text-teal-300 dark:border-teal-900';
        break;
      default:
        colorStyle = 'bg-stone-100 text-stone-700 dark:bg-stone-800 dark:text-stone-300';
    }
  } else if (priority) {
    text = priority;
    switch (priority) {
      case 'LOW':
        colorStyle = 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300';
        break;
      case 'MEDIUM':
        colorStyle = 'bg-sky-50 text-sky-700 dark:bg-sky-950/60 dark:text-sky-300';
        break;
      case 'HIGH':
        colorStyle = 'bg-orange-50 text-orange-700 border border-orange-200/60 dark:bg-orange-950/60 dark:text-orange-300';
        break;
      case 'URGENT':
        colorStyle = 'bg-rose-50 text-rose-700 font-semibold border border-rose-200 dark:bg-rose-950/80 dark:text-rose-300';
        break;
    }
  } else if (status) {
    text = status.replace('_', ' ');
    if (status === 'COMPLETED' || status === 'PURCHASED' || status === 'READY_TO_BUY') {
      colorStyle = 'bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300';
    } else if (status === 'IN_PROGRESS' || status === 'SAVING') {
      colorStyle = 'bg-amber-50 text-amber-700 border border-amber-200 dark:bg-amber-950/60 dark:text-amber-300';
    } else if (status === 'CANCELLED' || status === 'REMOVED') {
      colorStyle = 'bg-stone-100 text-stone-500 line-through dark:bg-stone-800 dark:text-stone-400';
    }
  } else if (horizon) {
    text = horizon;
    colorStyle = 'bg-teal-50 text-teal-800 dark:bg-teal-950/60 dark:text-teal-300 border border-teal-200/60';
  }

  const px = size === 'sm' ? 'px-2 py-0.5 text-[10px]' : 'px-2.5 py-1 text-xs';

  return (
    <span className={`inline-flex items-center font-medium rounded-md uppercase tracking-wider ${px} ${colorStyle}`}>
      {text}
    </span>
  );
};
