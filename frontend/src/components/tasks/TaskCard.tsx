import React from 'react';
import { Task } from '../../types';
import { Badge } from '../common/Badge';
import { Calendar, Gift, CheckSquare, Repeat, Copy, Trash2, CheckCircle2, Clock } from 'lucide-react';
import confetti from 'canvas-confetti';

interface TaskCardProps {
  task: Task;
  onToggleComplete: (task: Task) => void;
  onEdit: (task: Task) => void;
  onDelete: (task: Task) => void;
  onDuplicate: (task: Task) => void;
}

export const TaskCard: React.FC<TaskCardProps> = ({
  task,
  onToggleComplete,
  onEdit,
  onDelete,
  onDuplicate,
}) => {
  const isCompleted = task.status === 'COMPLETED';

  const handleCheckboxClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!isCompleted && (task.monetaryRewardAmount || task.nonMonetaryRewardName)) {
      confetti({
        particleCount: 60,
        spread: 70,
        origin: { y: 0.75 },
      });
    }
    onToggleComplete(task);
  };

  const completedSubtasks = task.subtasks ? task.subtasks.filter((s) => s.completed).length : 0;
  const totalSubtasks = task.subtasks ? task.subtasks.length : 0;

  // Left Priority Accent Border Strip
  let priorityBorderClass = 'border-l-4 border-l-slate-300 dark:border-l-slate-700';
  if (task.priority === 'URGENT') priorityBorderClass = 'border-l-4 border-l-rose-500';
  else if (task.priority === 'HIGH') priorityBorderClass = 'border-l-4 border-l-orange-500';
  else if (task.priority === 'MEDIUM') priorityBorderClass = 'border-l-4 border-l-sky-500';

  return (
    <div
      onClick={() => onEdit(task)}
      className={`group bg-white dark:bg-[#16171B] border border-stone-200/70 dark:border-white/[0.07] ${priorityBorderClass} rounded-2xl p-4 transition-all duration-200 cursor-pointer shadow-surface-light dark:shadow-surface-dark hover:shadow-md hover:border-stone-300 dark:hover:border-white/20 ${
        isCompleted ? 'opacity-70 bg-stone-50/50 dark:bg-[#121316]' : ''
      }`}
    >
      <div className="flex items-start gap-3.5">
        {/* Interactive Checkbox */}
        <button
          type="button"
          onClick={handleCheckboxClick}
          className={`w-5 h-5 rounded-lg flex items-center justify-center mt-0.5 shrink-0 transition-all duration-150 ${
            isCompleted
              ? 'bg-teal-600 border-teal-600 text-white shadow-sm'
              : 'border-2 border-stone-300 dark:border-stone-600 hover:border-teal-500 bg-white dark:bg-stone-800'
          }`}
          aria-label={isCompleted ? 'Mark task incomplete' : 'Mark task complete'}
        >
          {isCompleted && <CheckCircle2 className="w-4 h-4 fill-current stroke-white" />}
        </button>

        {/* Content Body */}
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <h4
              className={`text-sm font-bold text-stone-900 dark:text-stone-100 leading-snug break-words ${
                isCompleted ? 'line-through text-stone-400 dark:text-stone-500 font-medium' : ''
              }`}
            >
              {task.title}
            </h4>

            {/* Quick Actions (Duplicate & Delete) */}
            <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity shrink-0" onClick={(e) => e.stopPropagation()}>
              <button
                type="button"
                onClick={() => onDuplicate(task)}
                className="p-1.5 text-stone-400 hover:text-stone-700 dark:hover:text-stone-200 rounded-lg hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors"
                title="Duplicate task"
              >
                <Copy className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => onDelete(task)}
                className="p-1.5 text-stone-400 hover:text-rose-600 dark:hover:text-rose-400 rounded-lg hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors"
                title="Delete task"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {task.description && (
            <p className="text-xs text-stone-500 dark:text-stone-400 mt-1 line-clamp-2 leading-relaxed">
              {task.description}
            </p>
          )}

          {/* Badges & Meta Row */}
          <div className="flex flex-wrap items-center gap-2 mt-3">
            <Badge category={task.category} size="sm" />
            <Badge priority={task.priority} size="sm" />

            {task.dueDate && (
              <span className="inline-flex items-center gap-1 text-[11px] text-stone-500 dark:text-stone-400 font-medium bg-stone-100/70 dark:bg-stone-800/60 px-2 py-0.5 rounded-md">
                <Calendar className="w-3 h-3 text-stone-400" />
                {task.dueDate}
              </span>
            )}

            {task.scheduledTime && (
              <span className="inline-flex items-center gap-1 text-[11px] text-stone-500 dark:text-stone-400 font-medium bg-stone-100/70 dark:bg-stone-800/60 px-2 py-0.5 rounded-md">
                <Clock className="w-3 h-3 text-stone-400" />
                {task.scheduledTime}
              </span>
            )}

            {task.recurringRule && task.recurringRule !== 'NONE' && (
              <span className="inline-flex items-center gap-1 text-[10px] text-teal-700 dark:text-teal-300 font-bold bg-teal-50 dark:bg-teal-950/60 px-2 py-0.5 rounded-md border border-teal-200/50">
                <Repeat className="w-3 h-3" />
                {task.recurringRule}
              </span>
            )}

            {totalSubtasks > 0 && (
              <span className="text-[10px] font-bold text-stone-600 dark:text-stone-400 bg-stone-100 dark:bg-stone-800 px-2 py-0.5 rounded-md">
                Subtasks: {completedSubtasks}/{totalSubtasks}
              </span>
            )}
          </div>

          {/* Rewards Badge Footer */}
          {(task.monetaryRewardAmount || task.nonMonetaryRewardName) && (
            <div className="mt-3 pt-2.5 border-t border-stone-100 dark:border-white/[0.05] flex flex-wrap items-center gap-2 text-xs">
              <span className="text-[10px] uppercase font-extrabold text-amber-600 dark:text-amber-400 tracking-wider flex items-center gap-1">
                <Gift className="w-3.5 h-3.5" /> Reward:
              </span>
              {task.monetaryRewardAmount && task.monetaryRewardAmount > 0 && (
                <span className="font-extrabold text-emerald-800 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/70 px-2.5 py-0.5 rounded-md text-[11px] border border-emerald-200/50 dark:border-emerald-800/60">
                  {task.monetaryRewardCurrency === 'INR' ? '₹' : task.monetaryRewardCurrency}
                  {task.monetaryRewardAmount}
                </span>
              )}
              {task.nonMonetaryRewardName && (
                <span className="font-semibold text-stone-800 dark:text-stone-200 bg-amber-50 dark:bg-amber-950/70 px-2.5 py-0.5 rounded-md text-[11px] border border-amber-200/50 dark:border-amber-800/60">
                  {task.nonMonetaryRewardEmoji} {task.nonMonetaryRewardName}
                </span>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
