import React from 'react';

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  className?: string;
  hoverEffect?: boolean;
  variant?: 'default' | 'elevated' | 'glass' | 'subtle';
}

export const Card: React.FC<CardProps> = ({
  children,
  className = '',
  hoverEffect = false,
  variant = 'default',
  ...props
}) => {
  let baseStyle = 'bg-white dark:bg-[#16171B] border border-stone-200/70 dark:border-white/[0.07] rounded-2xl p-5 shadow-surface-light dark:shadow-surface-dark transition-all duration-200 ease-out';

  if (variant === 'elevated') {
    baseStyle = 'bg-white dark:bg-[#1C1D22] border border-stone-200/90 dark:border-white/[0.1] rounded-2xl p-5 shadow-md dark:shadow-2xl transition-all duration-200 ease-out';
  } else if (variant === 'glass') {
    baseStyle = 'glass-panel border border-stone-200/60 dark:border-white/[0.08] rounded-2xl p-5 shadow-surface-light dark:shadow-surface-dark transition-all duration-200 ease-out';
  } else if (variant === 'subtle') {
    baseStyle = 'bg-stone-50/70 dark:bg-[#131417] border border-stone-200/50 dark:border-white/[0.05] rounded-2xl p-4 transition-all duration-200 ease-out';
  }

  const hoverStyle = hoverEffect
    ? 'hover:-translate-y-0.5 hover:shadow-lg hover:border-teal-500/40 dark:hover:border-teal-500/40 cursor-pointer active:translate-y-0'
    : '';

  return (
    <div className={`${baseStyle} ${hoverStyle} ${className}`} {...props}>
      {children}
    </div>
  );
};
