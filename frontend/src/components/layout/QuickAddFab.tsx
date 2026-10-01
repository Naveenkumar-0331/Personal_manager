import React, { useState } from 'react';
import { Plus } from 'lucide-react';
import { TaskQuickAddModal } from '../tasks/TaskQuickAddModal';
import { GoalModal } from '../goals/GoalModal';

interface QuickAddFabProps {
  onRefresh?: () => void;
}

export const QuickAddFab: React.FC<QuickAddFabProps> = ({ onRefresh }) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [isGoalModalOpen, setIsGoalModalOpen] = useState(false);

  return (
    <>
      <div className="fixed bottom-20 right-5 md:bottom-8 md:right-8 z-40">
        {/* Quick Add Sub-Buttons */}
        {isMenuOpen && (
          <div className="flex flex-col items-end gap-2 mb-3 animate-in fade-in slide-in-from-bottom-2 duration-150">
            <button
              onClick={() => {
                setIsMenuOpen(false);
                setIsGoalModalOpen(true);
              }}
              className="flex items-center gap-2 px-4 py-2 bg-white dark:bg-stone-800 text-stone-800 dark:text-stone-100 rounded-xl shadow-lg border border-stone-200 dark:border-stone-700 text-xs font-semibold hover:bg-stone-50 transition-all"
            >
              <span>🎯 Add Goal</span>
            </button>
            <button
              onClick={() => {
                setIsMenuOpen(false);
                setIsTaskModalOpen(true);
              }}
              className="flex items-center gap-2 px-4 py-2 bg-white dark:bg-stone-800 text-stone-800 dark:text-stone-100 rounded-xl shadow-lg border border-stone-200 dark:border-stone-700 text-xs font-semibold hover:bg-stone-50 transition-all"
            >
              <span>✅ Quick Add Task</span>
            </button>
          </div>
        )}

        {/* Main Floating Action Button */}
        <button
          onClick={() => setIsMenuOpen(!isMenuOpen)}
          className={`w-13 h-13 rounded-2xl bg-teal-600 hover:bg-teal-700 text-white shadow-xl flex items-center justify-center transition-transform duration-200 ${
            isMenuOpen ? 'rotate-45 bg-stone-800 dark:bg-stone-700' : 'hover:scale-105'
          }`}
          title="Quick Add Task or Goal"
        >
          <Plus className="w-6 h-6 stroke-[2.5]" />
        </button>
      </div>

      <TaskQuickAddModal
        isOpen={isTaskModalOpen}
        onClose={() => setIsTaskModalOpen(false)}
        onCreated={() => {
          if (onRefresh) onRefresh();
        }}
      />

      <GoalModal
        isOpen={isGoalModalOpen}
        onClose={() => setIsGoalModalOpen(false)}
        onCreated={() => {
          if (onRefresh) onRefresh();
        }}
      />
    </>
  );
};
