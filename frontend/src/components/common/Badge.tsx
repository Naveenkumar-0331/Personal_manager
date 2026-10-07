import React from 'react';
import { Category, Priority, TaskStatus, GoalHorizon, BucketListStatus } from '../../types';
import { Briefcase, BookOpen, User, Activity, Wallet, Folder, Flame, AlertCircle } from 'lucide-react';

interface BadgeProps {
  label?: string;
  category?: Category;
  priority?: Priority;
  status?: TaskStatus | BucketListStatus;
  horizon?: GoalHorizon;
  size?: 'sm' | 'md';
  showIcon?: boolean;
}

export const Badge: React.FC<BadgeProps> = ({
  label,
  category,
  priority,
  status,
  horizon,
  size = 'md',
  showIcon = true,
}) => {
  let text = label || '';
  let colorStyle = 'bg-stone-100 text-stone-700 dark:bg-stone-800 dark:text-stone-300';
  let IconComponent: React.ElementType | null = null;

  if (category) {
    text = category;
    switch (category) {
      case 'WORK':
        IconComponent = Briefcase;
        colorStyle = 'bg-blue-50/90 text-blue-700 border border-blue-200/60 dark:bg-blue-950/40 dark:text-blue-300 dark:border-blue-800/60';
        break;
      case 'STUDY':
        IconComponent = BookOpen;
        colorStyle = 'bg-indigo-50/90 text-indigo-700 border border-indigo-200/60 dark:bg-indigo-950/40 dark:text-indigo-300 dark:border-indigo-800/60';
        break;
      case 'PERSONAL':
        IconComponent = User;
        colorStyle = 'bg-amber-50/90 text-amber-800 border border-amber-200/60 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-800/60';
        break;
      case 'HEALTH':
        IconComponent = Activity;
        colorStyle = 'bg-emerald-50/90 text-emerald-800 border border-emerald-200/60 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800/60';
        break;
      case 'FINANCE':
        IconComponent = Wallet;
        colorStyle = 'bg-teal-50/90 text-teal-800 border border-teal-200/60 dark:bg-teal-950/40 dark:text-teal-300 dark:border-teal-800/60';
        break;
      default:
        IconComponent = Folder;
        colorStyle = 'bg-stone-100 text-stone-700 dark:bg-stone-800 dark:text-stone-300';
    }
  } else if (priority) {
    text = priority;
    switch (priority) {
      case 'LOW':
        colorStyle = 'bg-slate-100/80 text-slate-700 border border-slate-200/60 dark:bg-slate-800/60 dark:text-slate-300 dark:border-slate-700/60';
        break;
      case 'MEDIUM':
        colorStyle = 'bg-sky-50/90 text-sky-700 border border-sky-200/60 dark:bg-sky-950/40 dark:text-sky-300 dark:border-sky-800/60';
        break;
      case 'HIGH':
        colorStyle = 'bg-orange-50/90 text-orange-800 border border-orange-200/60 dark:bg-orange-950/40 dark:text-orange-300 dark:border-orange-800/60';
        break;
      case 'URGENT':
        IconComponent = AlertCircle;
        colorStyle = 'bg-rose-50/90 text-rose-800 font-bold border border-rose-200 dark:bg-rose-950/60 dark:text-rose-300 dark:border-rose-800';
        break;
    }
  } else if (status) {
    text = status.replace('_', ' ');
    if (status === 'COMPLETED' || status === 'PURCHASED' || status === 'READY_TO_BUY') {
      colorStyle = 'bg-emerald-50 text-emerald-800 border border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800/60';
    } else if (status === 'IN_PROGRESS' || status === 'SAVING') {
      colorStyle = 'bg-amber-50 text-amber-800 border border-amber-200 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800/60';
    } else if (status === 'CANCELLED' || status === 'REMOVED') {
      colorStyle = 'bg-stone-100 text-stone-500 line-through dark:bg-stone-800 dark:text-stone-400';
    }
  } else if (horizon) {
    text = horizon;
    colorStyle = 'bg-teal-50/90 text-teal-800 dark:bg-teal-950/50 dark:text-teal-300 border border-teal-200/60 dark:border-teal-800/60';
  }

  const px = size === 'sm' ? 'px-2 py-0.5 text-[10px]' : 'px-2.5 py-1 text-xs';
  const iconSize = size === 'sm' ? 'w-2.5 h-2.5' : 'w-3 h-3';

  return (
    <span className={`inline-flex items-center gap-1.5 font-semibold rounded-md uppercase tracking-wider ${px} ${colorStyle}`}>
      {showIcon && IconComponent && <IconComponent className={iconSize} />}
      <span>{text}</span>
    </span>
  );
};
