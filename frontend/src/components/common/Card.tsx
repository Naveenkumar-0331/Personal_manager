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
  let baseStyle = 'toy bg-white dark:bg-stone-900 rounded-3xl p-5 transition-all duration-200 ease-out';

  if (variant === 'subtle') {
    baseStyle = 'toy bg-cream dark:bg-stone-900 rounded-3xl p-4 transition-all duration-200 ease-out';
  }

  const hoverStyle = hoverEffect
    ? 'hover:-translate-y-1 cursor-pointer active:translate-y-0'
    : '';

  return (
    <div className={`${baseStyle} ${hoverStyle} ${className}`} {...props}>
      {children}
    </div>
  );
};
