import React from 'react';
import { Task } from '../../types';
import { Badge } from '../common/Badge';
import { Calendar, Clock, Gift, Tag, CheckSquare, Repeat, MoreVertical, Copy, Trash2, Edit3 } from 'lucide-react';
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
        particleCount: 50,
        spread: 60,
        origin: { y: 0.7 },
      });
    }
    onToggleComplete(task);
  };

  const completedSubtasks = task.subtasks ? task.subtasks.filter((s) => s.completed).length : 0;
  const totalSubtasks = task.subtasks ? task.subtasks.length : 0;

  return (
    <div
      onClick={() => onEdit(task)}
      className={`bg-white dark:bg-stone-900 border rounded-2xl p-4 transition-all duration-200 cursor-pointer shadow-sm hover:shadow-md ${
        isCompleted
          ? 'border-stone-200/50 dark:border-stone-800/50 opacity-75 bg-stone-50/40 dark:bg-stone-900/40'
          : 'border-stone-200/80 dark:border-stone-800 hover:border-teal-500/30'
      }`}
    >
      <div className="flex items-start gap-3">
        {/* Checkbox */}
        <button
          onClick={handleCheckboxClick}
          className={`w-5 h-5 rounded-lg flex items-center justify-center mt-0.5 shrink-0 transition-all ${
            isCompleted
              ? 'bg-teal-600 border-teal-600 text-white'
              : 'border-2 border-stone-300 dark:border-stone-600 hover:border-teal-500 bg-white dark:bg-stone-800'
          }`}
        >
          {isCompleted && <CheckSquare className="w-3.5 h-3.5 fill-current" />}
        </button>

        {/* Task Info */}
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <h4
              className={`text-sm font-semibold text-stone-900 dark:text-stone-100 leading-snug break-words ${
                isCompleted ? 'line-through text-stone-400 dark:text-stone-500 font-normal' : ''
              }`}
            >
              {task.title}
            </h4>

            {/* Menu options */}
            <div className="flex items-center gap-1 shrink-0" onClick={(e) => e.stopPropagation()}>
              <button
                onClick={() => onDuplicate(task)}
                className="p-1 text-stone-400 hover:text-stone-600 dark:hover:text-stone-200 rounded-lg hover:bg-stone-100 dark:hover:bg-stone-800"
                title="Duplicate task"
              >
                <Copy className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => onDelete(task)}
                className="p-1 text-stone-400 hover:text-rose-600 dark:hover:text-rose-400 rounded-lg hover:bg-rose-50 dark:hover:bg-rose-950/40"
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

          {/* Badges & Meta */}
          <div className="flex flex-wrap items-center gap-2 mt-3">
            <Badge category={task.category} size="sm" />
            <Badge priority={task.priority} size="sm" />

            {task.dueDate && (
              <span className="inline-flex items-center gap-1 text-[11px] text-stone-500 dark:text-stone-400 font-medium">
                <Calendar className="w-3 h-3 text-stone-400" />
                {task.dueDate}
              </span>
            )}

            {task.recurringRule && task.recurringRule !== 'NONE' && (
              <span className="inline-flex items-center gap-1 text-[10px] text-teal-700 dark:text-teal-300 font-semibold bg-teal-50 dark:bg-teal-950/60 px-2 py-0.5 rounded-md border border-teal-200/50">
                <Repeat className="w-3 h-3" />
                {task.recurringRule}
              </span>
            )}

            {totalSubtasks > 0 && (
              <span className="text-[11px] text-stone-500 font-medium">
                Subtasks: {completedSubtasks}/{totalSubtasks}
              </span>
            )}
          </div>

          {/* Rewards Badge */}
          {(task.monetaryRewardAmount || task.nonMonetaryRewardName) && (
            <div className="mt-2.5 pt-2 border-t border-stone-100 dark:border-stone-800/80 flex flex-wrap items-center gap-2 text-xs">
              <span className="text-[10px] uppercase font-bold text-amber-600 dark:text-amber-400 tracking-wider flex items-center gap-1">
                <Gift className="w-3.5 h-3.5" /> Reward:
              </span>
              {task.monetaryRewardAmount && task.monetaryRewardAmount > 0 && (
                <span className="font-bold text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/60 px-2 py-0.5 rounded-md text-[11px]">
                  {task.monetaryRewardCurrency === 'INR' ? '₹' : task.monetaryRewardCurrency}
                  {task.monetaryRewardAmount}
                </span>
              )}
              {task.nonMonetaryRewardName && (
                <span className="font-medium text-stone-700 dark:text-stone-300 bg-amber-50 dark:bg-amber-950/60 px-2 py-0.5 rounded-md text-[11px]">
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
