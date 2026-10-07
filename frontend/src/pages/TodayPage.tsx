import React, { useState, useEffect } from 'react';
import { DashboardSummary, Task } from '../types';
import { apiRequest } from '../services/api';
import { useToast } from '../context/ToastContext';
import { Card } from '../components/common/Card';
import { ProgressRing } from '../components/common/ProgressRing';
import { ProgressBar } from '../components/common/ProgressBar';
import { TaskCard } from '../components/tasks/TaskCard';
import { EmptyState } from '../components/common/EmptyState';
import { TaskQuickAddModal } from '../components/tasks/TaskQuickAddModal';
import { TaskDetailModal } from '../components/tasks/TaskDetailModal';
import {
  CalendarCheck,
  AlertTriangle,
  Gift,
  Target,
  Plus,
  Flame,
  CheckCircle2,
  Sparkles,
  ArrowRight,
  TrendingUp,
  Clock,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export const TodayPage: React.FC = () => {
  const { showSuccess, showError } = useToast();
  const navigate = useNavigate();
  const [data, setData] = useState<DashboardSummary | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isQuickAddOpen, setIsQuickAddOpen] = useState<boolean>(false);
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [taskFilter, setTaskFilter] = useState<'all' | 'remaining' | 'completed'>('all');

  const fetchDashboard = async () => {
    try {
      const summary = await apiRequest<DashboardSummary>('/dashboard');
      setData(summary);
    } catch (err: any) {
      showError('Failed to load dashboard', err.message);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  const handleToggleComplete = async (task: Task) => {
    try {
      await apiRequest(`/tasks/${task.id}/complete`, { method: 'PATCH' });
      fetchDashboard();
    } catch (err: any) {
      showError('Action failed', err.message);
    }
  };

  const handleDeleteTask = async (task: Task) => {
    try {
      await apiRequest(`/tasks/${task.id}`, { method: 'DELETE' });
      showSuccess('Task Deleted');
      fetchDashboard();
    } catch (err: any) {
      showError('Failed to delete', err.message);
    }
  };

  const handleDuplicateTask = async (task: Task) => {
    try {
      await apiRequest(`/tasks/${task.id}/duplicate`, { method: 'POST' });
      showSuccess('Task Duplicated');
      fetchDashboard();
    } catch (err: any) {
      showError('Failed to duplicate', err.message);
    }
  };

  const handleLoadSampleData = async () => {
    try {
      await apiRequest('/user/load-sample-data', { method: 'POST' });
      showSuccess('Sample Data Loaded', 'Demo tasks, goals & rewards created!');
      fetchDashboard();
    } catch (err: any) {
      showError('Failed to load sample data', err.message);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="w-8 h-8 border-4 border-teal-600 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  const todayTasks = data?.todayTasks || [];
  const filteredTodayTasks = todayTasks.filter((t) => {
    if (taskFilter === 'remaining') return t.status !== 'COMPLETED';
    if (taskFilter === 'completed') return t.status === 'COMPLETED';
    return true;
  });

  return (
    <div className="space-y-6 pb-24 md:pb-8">
      {/* Personalized Hero Command Banner */}
      <div className="relative bg-gradient-to-r from-teal-900 via-stone-900 to-slate-900 text-white p-6 md:p-8 rounded-3xl shadow-xl overflow-hidden border border-teal-500/20">
        <div className="absolute top-0 right-0 w-96 h-96 bg-teal-500/10 rounded-full blur-3xl pointer-events-none"></div>

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-teal-300 uppercase tracking-widest bg-teal-950/60 px-3 py-1 rounded-full border border-teal-800/60">
                {data?.currentDateFormatted}
              </span>
            </div>

            <h2 className="text-2xl md:text-3xl font-extrabold tracking-tight text-white leading-tight">
              {data?.greeting}
            </h2>

            <p className="text-xs text-stone-300 max-w-xl flex items-center gap-2 leading-relaxed">
              <Sparkles className="w-4 h-4 text-amber-400 shrink-0" />
              <span>{data?.motivationalMessage}</span>
            </p>
          </div>

          <button
            onClick={() => setIsQuickAddOpen(true)}
            className="px-5 py-3.5 bg-teal-500 hover:bg-teal-400 text-stone-950 font-extrabold text-xs rounded-2xl shadow-glow-teal flex items-center justify-center gap-2 transition-all duration-200 hover:scale-[1.02] active:scale-100 self-start md:self-auto shrink-0"
          >
            <Plus className="w-4 h-4 stroke-[3]" /> Quick Add Task
          </button>
        </div>
      </div>

      {/* 3 Metric Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {/* Card 1: Today Progress */}
        <Card variant="glass" className="flex items-center justify-between">
          <div className="space-y-1">
            <p className="text-xs font-bold text-stone-400 uppercase tracking-wider">Today's Tasks</p>
            <p className="text-3xl font-extrabold text-stone-900 dark:text-stone-100">
              {data?.completedTasksToday} <span className="text-sm font-semibold text-stone-400">/ {data?.totalTasksToday}</span>
            </p>
            <p className="text-xs text-stone-500 font-medium">
              {data?.remainingTasksToday === 0 && data?.totalTasksToday! > 0 ? (
                <span className="text-emerald-600 font-bold">All tasks completed! 🎉</span>
              ) : (
                `${data?.remainingTasksToday} remaining today`
              )}
            </p>
          </div>
          <ProgressRing progress={data?.dailyProgressPercentage || 0} size={96} strokeWidth={9} />
        </Card>

        {/* Card 2: Reward Wallet */}
        <Card
          variant="glass"
          hoverEffect
          onClick={() => navigate('/rewards')}
          className="flex flex-col justify-between"
        >
          <div className="flex items-center justify-between">
            <div className="w-10 h-10 rounded-xl bg-amber-50 dark:bg-amber-950/60 text-amber-600 flex items-center justify-center shadow-sm">
              <Gift className="w-5 h-5" />
            </div>
            <span className="text-[10px] font-bold text-teal-600 dark:text-teal-400 bg-teal-50 dark:bg-teal-950/60 px-2.5 py-1 rounded-full border border-teal-200/50">
              Reward Wallet
            </span>
          </div>

          <div className="mt-3">
            <p className="text-xs font-bold text-stone-400 uppercase tracking-wider">Available Balance</p>
            <p className="text-2xl font-extrabold text-stone-900 dark:text-stone-100 mt-0.5">
              {data?.preferredCurrency === 'INR' ? '₹' : data?.preferredCurrency} {(data?.availableMonetaryBalance || 0).toLocaleString()}
            </p>
          </div>

          {data?.nextRewardTarget && (
            <div className="mt-3 pt-2.5 border-t border-stone-100 dark:border-stone-800">
              <div className="flex justify-between text-[11px] mb-1">
                <span className="font-semibold text-stone-600 dark:text-stone-300 truncate max-w-[140px]">{data.nextRewardTarget.title}</span>
                <span className="font-extrabold text-teal-600">{data.nextRewardTarget.progressPercentage}%</span>
              </div>
              <ProgressBar progress={data.nextRewardTarget.progressPercentage || 0} height="h-1.5" />
            </div>
          )}
        </Card>

        {/* Card 3: Weekly Activity Sparkline */}
        <Card variant="glass" className="flex flex-col justify-between">
          <p className="text-xs font-bold text-stone-400 uppercase tracking-wider mb-2">7-Day Activity Trend</p>
          <div className="grid grid-cols-7 gap-1 text-center">
            {data?.weeklyActivity.map((day, idx) => {
              const isToday = idx === 6;
              const hasCompleted = day.completedCount > 0;
              return (
                <div
                  key={day.date}
                  className={`flex flex-col items-center p-2 rounded-xl border transition-all ${
                    isToday
                      ? 'bg-teal-50 dark:bg-teal-950/80 border-teal-400 dark:border-teal-700 shadow-sm'
                      : 'bg-stone-50/50 dark:bg-stone-800/40 border-stone-100 dark:border-stone-800/80'
                  }`}
                >
                  <span className="text-[10px] font-bold text-stone-400">{day.dayName}</span>
                  <div
                    className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold my-1 transition-transform ${
                      hasCompleted
                        ? 'bg-teal-600 text-white shadow-sm'
                        : 'bg-stone-200 dark:bg-stone-700 text-stone-500'
                    }`}
                  >
                    {day.completedCount}
                  </div>
                </div>
              );
            })}
          </div>
        </Card>
      </div>

      {/* Overdue Tasks Alert Section */}
      {data && data.overdueTasks.length > 0 && (
        <div className="space-y-3 bg-rose-50/60 dark:bg-rose-950/20 p-4 rounded-2xl border border-rose-200/60 dark:border-rose-900/60">
          <div className="flex items-center gap-2 text-rose-800 dark:text-rose-300 font-bold text-sm">
            <AlertTriangle className="w-4 h-4 text-rose-600" />
            <span>Overdue Tasks Needing Attention ({data.overdueTasks.length})</span>
          </div>

          <div className="space-y-2.5">
            {data.overdueTasks.map((task) => (
              <TaskCard
                key={task.id}
                task={task}
                onToggleComplete={handleToggleComplete}
                onEdit={(t) => setSelectedTask(t)}
                onDelete={handleDeleteTask}
                onDuplicate={handleDuplicateTask}
              />
            ))}
          </div>
        </div>
      )}

      {/* Today Scheduled Tasks */}
      <div className="space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <h3 className="text-base font-extrabold text-stone-900 dark:text-stone-100 flex items-center gap-2">
            <CalendarCheck className="w-5 h-5 text-teal-600" /> Today's Scheduled Tasks
          </h3>

          {/* Filter Segmented Buttons */}
          <div className="flex items-center gap-1 bg-stone-100 dark:bg-stone-800 p-1 rounded-xl text-xs font-bold self-start sm:self-auto">
            <button
              onClick={() => setTaskFilter('all')}
              className={`px-3 py-1 rounded-lg transition-all ${
                taskFilter === 'all' ? 'bg-white dark:bg-stone-900 text-stone-900 dark:text-stone-100 shadow-sm' : 'text-stone-500'
              }`}
            >
              All ({todayTasks.length})
            </button>
            <button
              onClick={() => setTaskFilter('remaining')}
              className={`px-3 py-1 rounded-lg transition-all ${
                taskFilter === 'remaining' ? 'bg-white dark:bg-stone-900 text-stone-900 dark:text-stone-100 shadow-sm' : 'text-stone-500'
              }`}
            >
              Remaining ({data?.remainingTasksToday})
            </button>
            <button
              onClick={() => setTaskFilter('completed')}
              className={`px-3 py-1 rounded-lg transition-all ${
                taskFilter === 'completed' ? 'bg-white dark:bg-stone-900 text-stone-900 dark:text-stone-100 shadow-sm' : 'text-stone-500'
              }`}
            >
              Completed ({data?.completedTasksToday})
            </button>
          </div>
        </div>

        {filteredTodayTasks.length > 0 ? (
          <div className="space-y-2.5">
            {filteredTodayTasks.map((task) => (
              <TaskCard
                key={task.id}
                task={task}
                onToggleComplete={handleToggleComplete}
                onEdit={(t) => setSelectedTask(t)}
                onDelete={handleDeleteTask}
                onDuplicate={handleDuplicateTask}
              />
            ))}
          </div>
        ) : (
          <EmptyState
            icon={CheckCircle2}
            title="No tasks found for today"
            description="Add your key priorities for today or populate your workspace with sample demo data."
            actionLabel="Load Sample Data"
            onAction={handleLoadSampleData}
          />
        )}
      </div>

      {/* Active Life Goals Preview */}
      {data && data.activeGoals.length > 0 && (
        <div className="space-y-3 pt-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-extrabold text-stone-900 dark:text-stone-100 flex items-center gap-2">
              <Target className="w-5 h-5 text-indigo-600" /> Active Life Goals
            </h3>
            <button
              onClick={() => navigate('/goals')}
              className="text-xs font-bold text-teal-600 dark:text-teal-400 hover:underline flex items-center gap-1"
            >
              View All Goals <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {data.activeGoals.map((goal) => (
              <Card key={goal.id} hoverEffect onClick={() => navigate('/goals')}>
                <div className="flex items-start justify-between">
                  <div>
                    <span className="text-[10px] font-bold text-teal-700 dark:text-teal-300 bg-teal-50 dark:bg-teal-950/60 px-2.5 py-0.5 rounded-full uppercase border border-teal-200/50">
                      {goal.horizon}
                    </span>
                    <h4 className="text-sm font-bold text-stone-900 dark:text-stone-100 mt-2 line-clamp-1">{goal.title}</h4>
                  </div>
                  <span className="text-sm font-extrabold text-teal-600">{goal.calculatedProgress}%</span>
                </div>
                <ProgressBar progress={goal.calculatedProgress || 0} height="h-2" className="mt-3" />
                <p className="text-[11px] text-stone-400 mt-2 truncate">{goal.progressExplanation}</p>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* Modals */}
      <TaskQuickAddModal
        isOpen={isQuickAddOpen}
        onClose={() => setIsQuickAddOpen(false)}
        onCreated={fetchDashboard}
      />

      {selectedTask && (
        <TaskDetailModal
          isOpen={!!selectedTask}
          task={selectedTask}
          onClose={() => setSelectedTask(null)}
          onUpdated={fetchDashboard}
        />
      )}
    </div>
  );
};
