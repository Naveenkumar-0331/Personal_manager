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
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export const TodayPage: React.FC = () => {
  const { showSuccess, showError } = useToast();
  const navigate = useNavigate();
  const [data, setData] = useState<DashboardSummary | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isQuickAddOpen, setIsQuickAddOpen] = useState<boolean>(false);
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);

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
      showSuccess('Sample Data Loaded', 'Sample tasks, goals, and rewards created!');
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

  const hasNoTasks = data && data.totalTasksToday === 0 && data.overdueTasks.length === 0;

  return (
    <div className="space-y-6 pb-24 md:pb-8">
      {/* Personalized Greeting Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-gradient-to-r from-teal-900 to-stone-900 text-white p-6 rounded-3xl shadow-lg relative overflow-hidden">
        <div className="relative z-10">
          <p className="text-xs text-teal-300 font-semibold uppercase tracking-wider">{data?.currentDateFormatted}</p>
          <h2 className="text-2xl md:text-3xl font-extrabold tracking-tight mt-1">{data?.greeting}</h2>
          <p className="text-xs text-stone-300 mt-2 max-w-xl flex items-center gap-1.5">
            <Sparkles className="w-4 h-4 text-amber-400 shrink-0" />
            {data?.motivationalMessage}
          </p>
        </div>

        <button
          onClick={() => setIsQuickAddOpen(true)}
          className="relative z-10 px-5 py-3 bg-teal-500 hover:bg-teal-400 text-stone-950 font-extrabold text-xs rounded-2xl shadow-md flex items-center justify-center gap-2 transition-all duration-150 self-start md:self-auto"
        >
          <Plus className="w-4 h-4 stroke-[3]" /> Add Task Now
        </button>
      </div>

      {/* Main Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {/* Today Progress Ring Card */}
        <Card className="flex items-center justify-around">
          <div className="space-y-1">
            <p className="text-xs font-bold text-stone-400 uppercase tracking-wider">Today's Progress</p>
            <p className="text-3xl font-extrabold text-stone-900 dark:text-stone-100">
              {data?.completedTasksToday} <span className="text-sm font-semibold text-stone-400">/ {data?.totalTasksToday}</span>
            </p>
            <p className="text-xs text-stone-500 font-medium">
              {data?.remainingTasksToday === 0 && data?.totalTasksToday! > 0 ? (
                <span className="text-emerald-600 font-bold">All done for today! 🎉</span>
              ) : (
                `${data?.remainingTasksToday} tasks remaining`
              )}
            </p>
          </div>
          <ProgressRing progress={data?.dailyProgressPercentage || 0} size={100} strokeWidth={9} />
        </Card>

        {/* Reward Wallet Quick View */}
        <Card className="flex flex-col justify-between" hoverEffect onClick={() => navigate('/rewards')}>
          <div className="flex items-center justify-between">
            <div className="w-10 h-10 rounded-xl bg-amber-50 dark:bg-amber-950/60 text-amber-600 flex items-center justify-center">
              <Gift className="w-5 h-5" />
            </div>
            <span className="text-[10px] font-bold text-teal-600 dark:text-teal-400 bg-teal-50 dark:bg-teal-950/60 px-2 py-1 rounded-md">
              Reward Wallet
            </span>
          </div>

          <div className="mt-3">
            <p className="text-xs font-semibold text-stone-400 uppercase tracking-wider">Available Balance</p>
            <p className="text-2xl font-extrabold text-stone-900 dark:text-stone-100 mt-0.5">
              {data?.preferredCurrency === 'INR' ? '₹' : data?.preferredCurrency} {data?.availableMonetaryBalance.toLocaleString()}
            </p>
          </div>

          {data?.nextRewardTarget && (
            <div className="mt-3 pt-3 border-t border-stone-100 dark:border-stone-800">
              <div className="flex justify-between text-[11px] mb-1">
                <span className="font-semibold text-stone-600 dark:text-stone-300 truncate max-w-[140px]">{data.nextRewardTarget.title}</span>
                <span className="font-bold text-teal-600">{data.nextRewardTarget.progressPercentage}%</span>
              </div>
              <ProgressBar progress={data.nextRewardTarget.progressPercentage || 0} height="h-1.5" />
            </div>
          )}
        </Card>

        {/* Compact Weekly Activity Bar */}
        <Card className="flex flex-col justify-between">
          <p className="text-xs font-bold text-stone-400 uppercase tracking-wider mb-2">Weekly Activity</p>
          <div className="grid grid-cols-7 gap-1 text-center">
            {data?.weeklyActivity.map((day, idx) => {
              const isToday = idx === 6;
              const hasCompleted = day.completedCount > 0;
              return (
                <div
                  key={day.date}
                  className={`flex flex-col items-center p-2 rounded-xl border transition-all ${
                    isToday
                      ? 'bg-teal-50 dark:bg-teal-950/60 border-teal-300 dark:border-teal-700'
                      : 'bg-stone-50/50 dark:bg-stone-800/40 border-stone-100 dark:border-stone-800'
                  }`}
                >
                  <span className="text-[10px] font-bold text-stone-400">{day.dayName}</span>
                  <div
                    className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold my-1 ${
                      hasCompleted
                        ? 'bg-teal-600 text-white'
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

      {/* Overdue Tasks Banner */}
      {data && data.overdueTasks.length > 0 && (
        <div className="space-y-3">
          <div className="flex items-center gap-2 text-rose-700 dark:text-rose-400 font-bold text-sm">
            <AlertTriangle className="w-4 h-4" />
            <span>Overdue Tasks ({data.overdueTasks.length})</span>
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

      {/* Scheduled Tasks Today */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-bold text-stone-900 dark:text-stone-100 flex items-center gap-2">
            <CalendarCheck className="w-5 h-5 text-teal-600" /> Today's Scheduled Tasks
          </h3>
          <button
            onClick={() => setIsQuickAddOpen(true)}
            className="text-xs font-bold text-teal-600 dark:text-teal-400 hover:underline flex items-center gap-1"
          >
            <Plus className="w-3.5 h-3.5" /> Add Task
          </button>
        </div>

        {data && data.todayTasks.length > 0 ? (
          <div className="space-y-2.5">
            {data.todayTasks.map((task) => (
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
            title="No tasks scheduled for today"
            description="Create your first task or load sample demo data to explore LifeOS productivity tracking."
            actionLabel="Load Sample Data"
            onAction={handleLoadSampleData}
          />
        )}
      </div>

      {/* Active Life Goals Preview */}
      {data && data.activeGoals.length > 0 && (
        <div className="space-y-3 pt-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-stone-900 dark:text-stone-100 flex items-center gap-2">
              <Target className="w-5 h-5 text-indigo-600" /> Active Life Goals
            </h3>
            <button
              onClick={() => navigate('/goals')}
              className="text-xs font-bold text-teal-600 dark:text-teal-400 hover:underline"
            >
              View All Goals &rarr;
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {data.activeGoals.map((goal) => (
              <Card key={goal.id} hoverEffect onClick={() => navigate('/goals')}>
                <div className="flex items-start justify-between">
                  <div>
                    <span className="text-[10px] font-bold text-teal-700 dark:text-teal-300 bg-teal-50 dark:bg-teal-950/60 px-2 py-0.5 rounded uppercase">
                      {goal.horizon}
                    </span>
                    <h4 className="text-sm font-bold text-stone-900 dark:text-stone-100 mt-1.5 line-clamp-1">{goal.title}</h4>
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
