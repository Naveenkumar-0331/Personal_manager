import { todayISO } from '../lib/date';
import React, { useEffect, useState } from 'react';
import { v3Api } from '../services/v3Api';
import { LifeOsV3Dashboard } from '../types/v3';
import {
  CheckCircle2,
  Clock,
  Repeat,
  BookOpen,
  HeartPulse,
  Wallet,
  TrendingUp,
  FolderKanban,
  Target,
  ArrowUpRight,
  Plus,
  Flame,
  Award,
  ChevronRight,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { eventsApi, eventTypes, upcoming, CalendarEvent } from '../lib/reminders';
import { GlobalQuickAddModal } from '../components/GlobalQuickAddModal';

export const UnifiedDashboardPage: React.FC = () => {
  const [data, setData] = useState<LifeOsV3Dashboard | null>(null);
  const [loading, setLoading] = useState(true);
  const [quickAddOpen, setQuickAddOpen] = useState(false);
  const navigate = useNavigate();
  const [events, setEvents] = useState<CalendarEvent[]>([]);

  useEffect(() => {
    fetchDashboard();
    eventsApi.list().then((list) => setEvents(list || [])).catch(() => {});
  }, []);

  const fetchDashboard = async () => {
    try {
      const dashboard = await v3Api.getUnifiedDashboard();
      setData(dashboard);
    } catch (err) {
      console.error('Failed to load unified dashboard', err);
    } finally {
      setLoading(false);
    }
  };

  const handleToggleHabit = async (habitId: string) => {
    try {
      await v3Api.toggleHabit(habitId, todayISO());
      fetchDashboard();
    } catch (err) {
      console.error('Failed to log habit', err);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="w-8 h-8 border-4 border-teal-600 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  const score = data?.productivityScore || 0;
  const breakdown = data?.scoreBreakdown;

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      {/* Score banner */}
      <div className="hero toy bg-teal-600 text-white rounded-3xl p-6 md:p-8 flex flex-col md:flex-row md:items-center gap-6 md:gap-10">
        <div className="relative w-44 h-44 shrink-0 self-center">
          <svg viewBox="0 0 180 180" className="w-full h-full -rotate-90" role="img" aria-label={`Productivity score ${score} out of 100`}>
            <circle cx="90" cy="90" r="74" fill="none" stroke="#3b1a99" strokeWidth="22" />
            <circle cx="90" cy="90" r="74" fill="none" stroke="#ffc93c" strokeWidth="22" strokeLinecap="round" strokeDasharray={`${(Math.min(score, 100) / 100) * 465} 465`} />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="font-display text-5xl font-extrabold leading-none">{score}</span>
            <span className="text-sm font-bold">of 100</span>
          </div>
        </div>

        <div className="flex-1 space-y-4">
          <h1 className="text-3xl md:text-5xl font-extrabold">Today's Life Overview</h1>
          <p className="text-sm max-w-xl">{breakdown?.explanation || 'Tasks (35%) + Habits (35%) + Study (15%) + Health (15%)'}</p>
          <div className="flex flex-wrap gap-2 text-sm font-extrabold">
            {[
              ['Tasks', breakdown?.taskScoreComponent || 0, 35],
              ['Habits', breakdown?.habitScoreComponent || 0, 35],
              ['Study', breakdown?.studyScoreComponent || 0, 15],
              ['Health', breakdown?.healthScoreComponent || 0, 15],
            ].map(([label, value, max]) => (
              <span key={label} className={`bright rounded-full px-4 py-2 ${value === max ? 'bg-mint' : 'bg-white'}`}>
                {label} {value}/{max}
              </span>
            ))}
          </div>
        </div>

        <button
          onClick={() => setQuickAddOpen(true)}
          className="flex items-center justify-center gap-2 px-5 py-3 rounded-full font-extrabold text-sm self-start"
        >
          <Plus className="w-4 h-4 stroke-[3]" />
          <span>Quick Add</span>
        </button>
      </div>

      <div>
        {upcoming(events, 14).length > 0 && (
        <button type="button" onClick={() => navigate('/more/calendar')} className="toy w-full text-left bg-white dark:bg-stone-900 rounded-3xl p-5 space-y-2 mb-5">
          <p className="text-xs font-bold uppercase tracking-wider text-stone-500">Coming up in 14 days</p>
          {upcoming(events, 14).slice(0, 5).map((e) => (
            <div key={`${e.id}-${e.on}`} className="flex justify-between gap-3 text-sm">
              <span className="font-bold">{e.title}</span>
              <span className="text-stone-500 shrink-0">{e.on === todayISO() ? 'Today' : e.on} · {eventTypes[e.type]}</span>
            </div>
          ))}
        </button>
      )}

      {/* Quick Module Summary Tiles */}
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-5">
          <div onClick={() => navigate('/tasks')} className="toy p-5 bg-white dark:bg-stone-900 rounded-3xl cursor-pointer transition-transform hover:-translate-y-1 group">
            <div className="p-3 w-fit rounded-2xl bg-teal-50 dark:bg-teal-950/60 text-teal-600 dark:text-teal-400 mb-3 group-hover:scale-110 transition-transform">
              <CheckCircle2 className="w-5 h-5" />
            </div>
            <p className="text-[11px] font-bold text-stone-400 uppercase tracking-wider">Tasks Today</p>
            <p className="text-2xl font-black text-stone-900 dark:text-stone-100 mt-1">
              {data?.tasksCompletedToday || 0} <span className="text-xs font-normal text-stone-400">/ {data?.totalTasksToday || 0}</span>
            </p>
            {data?.overdueTasksCount ? (
              <p className="text-[11px] font-semibold text-rose-500 mt-1">{data.overdueTasksCount} overdue</p>
            ) : (
              <p className="text-[11px] font-medium text-emerald-600 mt-1">On track</p>
            )}
          </div>

          <div onClick={() => navigate('/habits')} className="toy p-5 bg-lilac bright rounded-3xl cursor-pointer transition-transform hover:-translate-y-1 group">
            <div className="p-3 w-fit rounded-2xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 mb-3 group-hover:scale-110 transition-transform">
              <Repeat className="w-5 h-5" />
            </div>
            <p className="text-[11px] font-bold text-stone-400 uppercase tracking-wider">Habits Done</p>
            <p className="text-2xl font-black text-stone-900 dark:text-stone-100 mt-1">
              {data?.habitsCompletedToday || 0} <span className="text-xs font-normal text-stone-400">/ {data?.totalActiveHabits || 0}</span>
            </p>
            <p className="text-[11px] font-medium text-stone-400 mt-1">Daily streak active</p>
          </div>

          <div onClick={() => navigate('/education')} className="toy p-5 bg-sky2 bright rounded-3xl cursor-pointer transition-transform hover:-translate-y-1 group">
            <div className="p-3 w-fit rounded-2xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 mb-3 group-hover:scale-110 transition-transform">
              <BookOpen className="w-5 h-5" />
            </div>
            <p className="text-[11px] font-bold text-stone-400 uppercase tracking-wider">Study Time</p>
            <p className="text-2xl font-black text-stone-900 dark:text-stone-100 mt-1">
              {data?.studyMinutesToday || 0} <span className="text-xs font-normal text-stone-400">mins</span>
            </p>
            <p className="text-[11px] font-medium text-blue-600 dark:text-blue-400 mt-1">Learning active</p>
          </div>

          <div onClick={() => navigate('/health')} className="toy p-5 bg-mint bright rounded-3xl cursor-pointer transition-transform hover:-translate-y-1 group">
            <div className="p-3 w-fit rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 mb-3 group-hover:scale-110 transition-transform">
              <HeartPulse className="w-5 h-5" />
            </div>
            <p className="text-[11px] font-bold text-stone-400 uppercase tracking-wider">Workout / Water</p>
            <p className="text-2xl font-black text-stone-900 dark:text-stone-100 mt-1">
              {data?.workoutMinutesToday || 0}m <span className="text-xs font-normal text-stone-400">/ {data?.waterMlToday || 0}ml</span>
            </p>
            <p className="text-[11px] font-medium text-emerald-600 mt-1">{data?.sleepHoursToday || 0}h sleep</p>
          </div>

          <div onClick={() => navigate('/finance')} className="toy p-5 bg-sunny bright rounded-3xl cursor-pointer transition-transform hover:-translate-y-1 group">
            <div className="p-3 w-fit rounded-2xl bg-amber-50 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 mb-3 group-hover:scale-110 transition-transform">
              <Wallet className="w-5 h-5" />
            </div>
            <p className="text-[11px] font-bold text-stone-400 uppercase tracking-wider">Net Worth</p>
            <p className="text-2xl font-black text-stone-900 dark:text-stone-100 mt-1">
              ₹{(data?.netWorth || 0).toLocaleString()}
            </p>
            <p className="text-[11px] font-medium text-stone-400 mt-1">₹{(data?.monthlyExpenses || 0).toLocaleString()} spent this mo</p>
          </div>

          <div onClick={() => navigate('/projects')} className="toy p-5 bg-coral bright rounded-3xl cursor-pointer transition-transform hover:-translate-y-1 group">
            <div className="p-3 w-fit rounded-2xl bg-purple-50 dark:bg-purple-950/60 text-purple-600 dark:text-purple-400 mb-3 group-hover:scale-110 transition-transform">
              <FolderKanban className="w-5 h-5" />
            </div>
            <p className="text-[11px] font-bold text-stone-400 uppercase tracking-wider">Active Projects</p>
            <p className="text-2xl font-black text-stone-900 dark:text-stone-100 mt-1">
              {data?.activeProjects?.length || 0} <span className="text-xs font-normal text-stone-400">projects</span>
            </p>
            <p className="text-[11px] font-medium text-purple-600 dark:text-purple-400 mt-1">View board</p>
          </div>
        </div>
      </div>

      {/* Two Column Layout: Today Habits Checklist & Today Tasks */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Today Habits Checklist */}
        <div className="toy bg-white dark:bg-stone-900 p-6 rounded-3xl border border-stone-200/80 dark:border-stone-800 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Repeat className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
              <h3 className="font-bold text-stone-900 dark:text-stone-100 text-base">Today Habits Checklist</h3>
            </div>
            <button
              onClick={() => navigate('/habits')}
              className="text-xs font-bold text-teal-600 hover:text-teal-700 flex items-center gap-1"
            >
              Manage <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          {data?.todayHabits && data.todayHabits.length > 0 ? (
            <div className="space-y-2">
              {data.todayHabits.map((habit) => (
                <div
                  key={habit.id}
                  onClick={() => handleToggleHabit(habit.id)}
                  className={`flex items-center justify-between p-3.5 rounded-2xl border transition-all cursor-pointer ${
                    habit.completedToday
                      ? 'bg-indigo-50/40 dark:bg-indigo-950/20 border-indigo-200/60 dark:border-indigo-800/60 text-stone-500 line-through'
                      : 'bg-stone-50/50 dark:bg-stone-950/40 border-stone-200/60 dark:border-stone-800 hover:border-indigo-500/40 text-stone-900 dark:text-stone-100'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-6 h-6 rounded-lg flex items-center justify-center border transition-all ${
                        habit.completedToday
                          ? 'bg-indigo-600 border-indigo-600 text-white'
                          : 'border-stone-300 dark:border-stone-700'
                      }`}
                    >
                      {habit.completedToday && <CheckCircle2 className="w-4 h-4" />}
                    </div>
                    <span className="font-semibold text-sm">{habit.name}</span>
                  </div>
                  <div className="flex items-center gap-1 text-xs font-bold text-amber-500 bg-amber-50 dark:bg-amber-950/40 px-2 py-0.5 rounded-full">
                    <Flame className="w-3.5 h-3.5" />
                    <span>{habit.currentStreak || 0}d</span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-6 text-stone-400 text-xs">
              No habits scheduled for today. Click Quick Add to create one!
            </div>
          )}
        </div>

        {/* Priority Today Tasks */}
        <div className="toy bg-white dark:bg-stone-900 p-6 rounded-3xl border border-stone-200/80 dark:border-stone-800 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-teal-600 dark:text-teal-400" />
              <h3 className="font-bold text-stone-900 dark:text-stone-100 text-base">Priority Tasks for Today</h3>
            </div>
            <button
              onClick={() => navigate('/tasks')}
              className="text-xs font-bold text-teal-600 hover:text-teal-700 flex items-center gap-1"
            >
              All Tasks <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          {data?.todayTasks && data.todayTasks.length > 0 ? (
            <div className="space-y-2">
              {data.todayTasks.slice(0, 5).map((task) => (
                <div
                  key={task.id}
                  className="p-3.5 rounded-2xl border border-stone-200/60 dark:border-stone-800 bg-stone-50/50 dark:bg-stone-950/40 flex items-center justify-between"
                >
                  <div>
                    <h4 className="text-sm font-bold text-stone-900 dark:text-stone-100">{task.title}</h4>
                    <p className="text-[11px] text-stone-400 mt-0.5">{task.category} • {task.priority}</p>
                  </div>
                  <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                    task.status === 'COMPLETED' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'
                  }`}>
                    {task.status}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-6 text-stone-400 text-xs">
              All today's tasks completed! Great job!
            </div>
          )}
        </div>
      </div>

      <GlobalQuickAddModal
        isOpen={quickAddOpen}
        onClose={() => setQuickAddOpen(false)}
        onSuccess={fetchDashboard}
      />
    </div>
  );
};
