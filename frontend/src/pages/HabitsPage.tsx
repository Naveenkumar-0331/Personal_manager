import { todayISO } from '../lib/date';
import React, { useEffect, useState } from 'react';
import { v3Api } from '../services/v3Api';
import { Habit } from '../types/v3';
import { Repeat, Plus, Flame, Pause, Play, Trash2, CheckCircle2, Award } from 'lucide-react';
import { useToast } from '../context/ToastContext';

export const HabitsPage: React.FC = () => {
  const { showToast } = useToast();
  const [habits, setHabits] = useState<Habit[]>([]);
  const [loading, setLoading] = useState(true);

  // New habit form modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [frequency, setFrequency] = useState<'DAILY' | 'WEEKLY' | 'CUSTOM'>('DAILY');

  useEffect(() => {
    fetchHabits();
  }, []);

  const fetchHabits = async () => {
    try {
      const data = await v3Api.getHabits();
      setHabits(data || []);
    } catch (err) {
      console.error('Failed to load habits', err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateHabit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await v3Api.createHabit({ name, description, frequency });
      showToast('Habit created', 'success');
      setName('');
      setDescription('');
      setIsModalOpen(false);
      fetchHabits();
    } catch (err) {
      showToast('Failed to create habit', 'error');
    }
  };

  const handleLogHabit = async (id: string) => {
    try {
      await v3Api.toggleHabit(id, todayISO());
      showToast('Habit updated', 'success');
      fetchHabits();
    } catch (err) {
      showToast('Failed to log habit', 'error');
    }
  };

  const handleTogglePause = async (id: string, paused: boolean) => {
    try {
      await v3Api.setHabitStatus(id, paused ? 'ACTIVE' : 'PAUSED');
      showToast('Habit status updated', 'info');
      fetchHabits();
    } catch (err) {
      showToast('Failed to toggle pause', 'error');
    }
  };

  const handleDeleteHabit = async (id: string) => {
    if (!window.confirm('Delete this habit?')) return;
    try {
      await v3Api.deleteHabit(id);
      showToast('Habit deleted', 'info');
      fetchHabits();
    } catch (err) {
      showToast('Failed to delete habit', 'error');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 hero toy bg-teal-600 p-6 md:p-8 rounded-3xl text-white">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 text-xs font-semibold">
            <Repeat className="w-3.5 h-3.5" />
            <span>Habit Builder & Tracker</span>
          </div>
          <h1 className="text-2xl md:text-3xl font-black tracking-tight">Habit Tracker & Streaks</h1>
          <p className="text-stone-300 text-xs md:text-sm max-w-xl">
            Build consistency, track daily streaks, and pause habits when life gets busy without losing progress metrics.
          </p>
        </div>

        <button
          onClick={() => setIsModalOpen(true)}
          className="flex items-center gap-2 px-5 py-3 rounded-2xl bg-indigo-500 hover:bg-indigo-400 text-white font-bold text-sm shadow-lg transition-all"
        >
          <Plus className="w-4 h-4" />
          <span>New Habit</span>
        </button>
      </div>

      {/* Habit List */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {habits.map((habit) => (
          <div
            key={habit.id}
            className={`toy p-5 rounded-3xl transition-all flex flex-col justify-between ${
              habit.status === 'PAUSED'
                ? 'bg-stone-100/50 dark:bg-stone-900/40 border-stone-200 dark:border-stone-800 opacity-60'
                : 'bg-white dark:bg-stone-900 border-stone-200/80 dark:border-stone-800 shadow-sm hover:shadow-md'
            }`}
          >
            <div>
              <div className="flex items-start justify-between gap-2 mb-3">
                <div>
                  <h3 className="font-bold text-stone-900 dark:text-stone-100 text-base">{habit.name}</h3>
                  {habit.description && (
                    <p className="text-xs text-stone-500 dark:text-stone-400 mt-1 line-clamp-2">{habit.description}</p>
                  )}
                </div>
                <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-50 dark:bg-amber-950/50 border border-amber-200/60 dark:border-amber-800 text-amber-600 font-bold text-xs">
                  <Flame className="w-3.5 h-3.5" />
                  <span>{habit.currentStreak || 0}d streak</span>
                </div>
              </div>

              <div className="flex items-center gap-3 text-xs font-semibold text-stone-500 dark:text-stone-400 my-4">
                <span className="px-2.5 py-1 rounded-lg bg-stone-100 dark:bg-stone-800 uppercase tracking-wider text-[10px]">
                  {habit.frequency}
                </span>
                <span>Best: {habit.bestStreak || 0} days</span>
              </div>
            </div>

            <div className="pt-4 border-t border-stone-100 dark:border-stone-800 flex items-center justify-between">
              <button
                onClick={() => handleLogHabit(habit.id)}
                disabled={habit.status === 'PAUSED'}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                  habit.completedToday
                    ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300'
                    : habit.status === 'PAUSED'
                    ? 'bg-stone-200 text-stone-400 cursor-not-allowed'
                    : 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-sm'
                }`}
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>{habit.completedToday ? 'Done today (undo)' : 'Log Completion'}</span>
              </button>

              <div className="flex items-center gap-1">
                <button
                  onClick={() => handleTogglePause(habit.id, habit.status === 'PAUSED')}
                  className="p-2 text-stone-400 hover:text-stone-600 dark:hover:text-stone-200 rounded-xl"
                  title={habit.status === 'PAUSED' ? 'Resume habit' : 'Pause habit'}
                >
                  {habit.status === 'PAUSED' ? <Play className="w-4 h-4 text-emerald-500" /> : <Pause className="w-4 h-4" />}
                </button>
                <button
                  onClick={() => handleDeleteHabit(habit.id)}
                  className="p-2 text-stone-400 hover:text-rose-600 rounded-xl"
                  title="Delete habit"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="toy w-full max-w-md bg-white dark:bg-stone-900 rounded-3xl p-6 shadow-2xl border border-stone-200 dark:border-stone-800 space-y-4">
            <h3 className="text-lg font-bold text-stone-900 dark:text-stone-100">Create New Habit</h3>
            <form onSubmit={handleCreateHabit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-stone-500 uppercase tracking-wider mb-1">Habit Name</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Read 20 pages"
                  className="w-full px-4 py-2.5 rounded-xl border border-stone-200 dark:border-stone-700 bg-white dark:bg-stone-800 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-stone-500 uppercase tracking-wider mb-1">Frequency</label>
                <select
                  value={frequency}
                  onChange={(e) => setFrequency(e.target.value as any)}
                  className="w-full px-4 py-2.5 rounded-xl border border-stone-200 dark:border-stone-700 bg-white dark:bg-stone-800 text-sm"
                >
                  <option value="DAILY">Daily</option>
                  <option value="WEEKLY">Weekly</option>
                  <option value="CUSTOM">Custom</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-stone-500 uppercase tracking-wider mb-1">Description / Motivation</label>
                <textarea
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-stone-200 dark:border-stone-700 bg-white dark:bg-stone-800 text-sm resize-none"
                />
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-stone-200 dark:border-stone-700 text-stone-600 dark:text-stone-300 text-sm font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-indigo-600 text-white font-bold text-sm shadow-md hover:bg-indigo-700"
                >
                  Save Habit
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
