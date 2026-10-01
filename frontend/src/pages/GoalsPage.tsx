import React, { useState, useEffect } from 'react';
import { Goal, GoalHorizon } from '../types';
import { apiRequest } from '../services/api';
import { useToast } from '../context/ToastContext';
import { Card } from '../components/common/Card';
import { ProgressBar } from '../components/common/ProgressBar';
import { Badge } from '../components/common/Badge';
import { GoalModal } from '../components/goals/GoalModal';
import { EmptyState } from '../components/common/EmptyState';
import { Target, Plus, CheckCircle2, ChevronRight, Edit3, Trash2, TrendingUp } from 'lucide-react';

export const GoalsPage: React.FC = () => {
  const { showSuccess, showError } = useToast();
  const [goals, setGoals] = useState<Goal[]>([]);
  const [activeHorizon, setActiveHorizon] = useState<string>('ALL');
  const [isLoading, setIsLoading] = useState(true);
  const [isGoalModalOpen, setIsGoalModalOpen] = useState(false);
  const [goalToEdit, setGoalToEdit] = useState<Goal | null>(null);

  const fetchGoals = async () => {
    try {
      const query = activeHorizon === 'ALL' ? '/goals' : `/goals?horizon=${activeHorizon}`;
      const res = await apiRequest<Goal[]>(query);
      setGoals(res);
    } catch (err: any) {
      showError('Failed to load goals', err.message);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchGoals();
  }, [activeHorizon]);

  const handleDeleteGoal = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!window.confirm('Delete this goal? Linked tasks will remain as standalone tasks.')) return;
    try {
      await apiRequest(`/goals/${id}`, { method: 'DELETE' });
      showSuccess('Goal Deleted');
      fetchGoals();
    } catch (err: any) {
      showError('Failed to delete goal', err.message);
    }
  };

  const handleUpdateMeasurableProgress = async (goal: Goal, delta: number, e: React.MouseEvent) => {
    e.stopPropagation();
    const curr = (goal.currentValue || 0) + delta;
    if (curr < 0) return;
    try {
      await apiRequest(`/goals/${goal.id}/progress`, {
        method: 'PATCH',
        body: JSON.stringify({ currentValue: curr }),
      });
      fetchGoals();
    } catch (err: any) {
      showError('Update failed', err.message);
    }
  };

  return (
    <div className="space-y-5 pb-24 md:pb-8">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-extrabold text-stone-900 dark:text-stone-100 tracking-tight flex items-center gap-2">
            <Target className="w-6 h-6 text-indigo-600" /> Goal Horizons
          </h2>
          <p className="text-xs text-stone-500">Track 5 horizons from daily habits to lifetime achievements</p>
        </div>

        <button
          onClick={() => {
            setGoalToEdit(null);
            setIsGoalModalOpen(true);
          }}
          className="px-4 py-2.5 bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs rounded-xl shadow-md flex items-center justify-center gap-2 transition-all self-start sm:self-auto"
        >
          <Plus className="w-4 h-4 stroke-[3]" /> Add Goal
        </button>
      </div>

      {/* Horizon Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 border-b border-stone-200/80 dark:border-stone-800">
        {[
          { id: 'ALL', label: 'All Horizons' },
          { id: 'DAILY', label: 'Daily' },
          { id: 'WEEKLY', label: 'Weekly' },
          { id: 'MONTHLY', label: 'Monthly' },
          { id: 'YEARLY', label: 'Yearly' },
          { id: 'LIFETIME', label: 'Lifetime' },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveHorizon(tab.id)}
            className={`px-3.5 py-2 text-xs font-semibold rounded-xl whitespace-nowrap transition-all ${
              activeHorizon === tab.id
                ? 'bg-teal-600 text-white shadow-sm'
                : 'text-stone-600 dark:text-stone-400 hover:bg-stone-100 dark:hover:bg-stone-800'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Goals Grid */}
      {isLoading ? (
        <div className="flex items-center justify-center py-12">
          <div className="w-6 h-6 border-3 border-teal-600 border-t-transparent rounded-full animate-spin"></div>
        </div>
      ) : goals.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {goals.map((goal) => (
            <Card
              key={goal.id}
              hoverEffect
              onClick={() => {
                setGoalToEdit(goal);
                setIsGoalModalOpen(true);
              }}
              className="flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Badge horizon={goal.horizon} size="sm" />
                    {goal.category && <Badge category={goal.category} size="sm" />}
                  </div>

                  <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
                    <button
                      onClick={() => {
                        setGoalToEdit(goal);
                        setIsGoalModalOpen(true);
                      }}
                      className="p-1 text-stone-400 hover:text-stone-700 dark:hover:text-stone-200"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={(e) => handleDeleteGoal(goal.id, e)}
                      className="p-1 text-stone-400 hover:text-rose-600"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <h3 className="text-base font-bold text-stone-900 dark:text-stone-100 mt-2.5 leading-snug">
                  {goal.title}
                </h3>

                {goal.description && (
                  <p className="text-xs text-stone-500 mt-1 line-clamp-2 leading-relaxed">{goal.description}</p>
                )}
              </div>

              {/* Progress Bar & Explanation */}
              <div className="mt-4 pt-3 border-t border-stone-100 dark:border-stone-800">
                <div className="flex items-center justify-between text-xs mb-1.5">
                  <span className="font-semibold text-stone-600 dark:text-stone-300">
                    {goal.goalType === 'MEASURABLE' ? 'Numeric Progress' : 'Task & Milestone Completion'}
                  </span>
                  <span className="font-extrabold text-teal-600">{goal.calculatedProgress}%</span>
                </div>
                <ProgressBar progress={goal.calculatedProgress || 0} height="h-2.5" />

                <div className="flex items-center justify-between text-[11px] text-stone-400 mt-2">
                  <span>{goal.progressExplanation}</span>
                  {goal.targetDate && <span>Target: {goal.targetDate}</span>}
                </div>

                {/* Measurable quick adjust controls */}
                {goal.goalType === 'MEASURABLE' && (
                  <div
                    className="flex items-center gap-2 mt-3 pt-2 border-t border-stone-100 dark:border-stone-800"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <span className="text-[11px] font-semibold text-stone-500">Quick Update:</span>
                    <button
                      onClick={(e) => handleUpdateMeasurableProgress(goal, -1, e)}
                      className="px-2 py-0.5 bg-stone-100 dark:bg-stone-800 hover:bg-stone-200 text-stone-700 dark:text-stone-200 rounded font-bold text-xs"
                    >
                      -1
                    </button>
                    <button
                      onClick={(e) => handleUpdateMeasurableProgress(goal, +1, e)}
                      className="px-2 py-0.5 bg-teal-50 dark:bg-teal-950 hover:bg-teal-100 text-teal-700 dark:text-teal-300 rounded font-bold text-xs"
                    >
                      +1 {goal.unit}
                    </button>
                  </div>
                )}
              </div>
            </Card>
          ))}
        </div>
      ) : (
        <EmptyState
          icon={Target}
          title="No goals found"
          description="Create daily, weekly, or lifetime goals and link your tasks to track progress automatically."
          actionLabel="Create Goal"
          onAction={() => {
            setGoalToEdit(null);
            setIsGoalModalOpen(true);
          }}
        />
      )}

      {/* Goal Modal */}
      <GoalModal
        isOpen={isGoalModalOpen}
        onClose={() => setIsGoalModalOpen(false)}
        onCreated={fetchGoals}
        goalToEdit={goalToEdit}
      />
    </div>
  );
};
