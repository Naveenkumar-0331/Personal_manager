import React from 'react';

interface ProgressBarProps {
  progress: number; // 0 - 100
  height?: string;
  className?: string;
  color?: string;
}

export const ProgressBar: React.FC<ProgressBarProps> = ({
  progress,
  height = 'h-2.5',
  className = '',
  color = 'bg-teal-600 dark:bg-teal-500',
}) => {
  const normalized = Math.min(100, Math.max(0, progress));

  return (
    <div className={`w-full bg-stone-100 dark:bg-stone-800 rounded-full overflow-hidden ${height} ${className}`}>
      <div
        className={`${height} ${color} rounded-full transition-all duration-500 ease-out`}
        style={{ width: `${normalized}%` }}
      />
    </div>
  );
};
