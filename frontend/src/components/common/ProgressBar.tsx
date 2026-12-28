import React from 'react';

interface ProgressBarProps {
  progress: number; // 0 - 100
  height?: string;
  className?: string;
  color?: string;
}

export const ProgressBar: React.FC<ProgressBarProps> = ({
  progress,
  height = 'h-3.5',
  className = '',
  color = 'bg-teal-600 dark:bg-teal-500',
}) => {
  const normalized = Math.min(100, Math.max(0, progress));

  return (
    <div className={`w-full bg-white dark:bg-stone-800 border-2 border-ink dark:border-teal-300 rounded-full overflow-hidden box-content ${height} ${className}`}>
      <div
        className={`${height} ${color} rounded-full transition-all duration-500 ease-out`}
        style={{ width: `${normalized}%` }}
      />
    </div>
  );
};
