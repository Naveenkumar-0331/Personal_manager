import React, { useState } from 'react';
import { v3Api } from '../services/v3Api';
import { apiRequest } from '../services/api';
import { X, CheckSquare, Target, Repeat, HeartPulse, BookOpen, FolderKanban, NotebookPen } from 'lucide-react';
import { useToast } from '../context/ToastContext';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

type QuickAddType = 'TASK' | 'HABIT' | 'GOAL' | 'HEALTH' | 'STUDY' | 'PROJECT' | 'REVIEW';

export const GlobalQuickAddModal: React.FC<Props> = ({ isOpen, onClose, onSuccess }) => {
  const { showToast } = useToast();
  const [activeType, setActiveType] = useState<QuickAddType>('TASK');
  const [loading, setLoading] = useState(false);

  // Form states
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('PERSONAL');
  const [priority, setPriority] = useState('MEDIUM');
  
  // Health specific
  const [healthType, setHealthType] = useState<'EXERCISE' | 'WATER' | 'SLEEP' | 'WEIGHT'>('EXERCISE');
  const [durationMins, setDurationMins] = useState(30);
  const [waterMl, setWaterMl] = useState(500);
  const [sleepHours, setSleepHours] = useState(7.5);

  // Review specific
  const [moodRating, setMoodRating] = useState(4);
  const [productivityRating, setProductivityRating] = useState(4);
  const [wins, setWins] = useState('');

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() && activeType !== 'HEALTH' && activeType !== 'REVIEW') return;
    setLoading(true);

    try {
      if (activeType === 'TASK') {
        await apiRequest('/tasks', {
          method: 'POST',
          body: JSON.stringify({ title, description, category, priority, status: 'TO_DO' }),
        });
        showToast('Task added successfully', 'success');
      } else if (activeType === 'HABIT') {
        await v3Api.createHabit({ name: title, description, frequency: 'DAILY' });
        showToast('Habit created successfully', 'success');
      } else if (activeType === 'GOAL') {
        await apiRequest('/goals', {
          method: 'POST',
          body: JSON.stringify({
            title,
            description,
            horizon: 'MONTHLY',
            goalType: 'TASK_BASED',
            startDate: new Date().toISOString().split('T')[0],
          }),
        });
        showToast('Goal created successfully', 'success');
      } else if (activeType === 'HEALTH') {
        await v3Api.logHealth({
          logDate: new Date().toISOString().split('T')[0],
          logType: healthType,
          activityName: healthType === 'EXERCISE' ? (title || 'Workout') : undefined,
          durationMinutes: healthType === 'EXERCISE' ? durationMins : undefined,
          waterMl: healthType === 'WATER' ? waterMl : undefined,
          sleepHours: healthType === 'SLEEP' ? sleepHours : undefined,
          notes: description,
        });
        showToast('Health logged successfully', 'success');
      } else if (activeType === 'STUDY') {
        await v3Api.logStudySession({
          title: title || 'Study Session',
          durationMinutes: durationMins,
          sessionDate: new Date().toISOString(),
          notes: description,
        });
        showToast('Study session logged successfully', 'success');
      } else if (activeType === 'PROJECT') {
        await v3Api.createProject({
          name: title,
          description,
          category: category as any,
          priority: priority as any,
          status: 'ACTIVE',
        });
        showToast('Project created successfully', 'success');
      } else if (activeType === 'REVIEW') {
        await v3Api.createReview({
          reviewType: 'DAILY',
          reviewDate: new Date().toISOString().split('T')[0],
          moodRating,
          productivityRating,
          wins,
        });
        showToast('Daily review submitted successfully', 'success');
      }

      // Reset
      setTitle('');
      setDescription('');
      onClose();
      if (onSuccess) onSuccess();
    } catch (err: any) {
      showToast(err.message || 'Failed to create item', 'error');
    } finally {
      setLoading(false);
    }
  };

  const tabs: { type: QuickAddType; label: string; icon: React.FC<{ className?: string }> }[] = [
    { type: 'TASK', label: 'Task', icon: CheckSquare },
    { type: 'HABIT', label: 'Habit', icon: Repeat },
    { type: 'GOAL', label: 'Goal', icon: Target },
    { type: 'HEALTH', label: 'Health', icon: HeartPulse },
    { type: 'STUDY', label: 'Study', icon: BookOpen },
    { type: 'PROJECT', label: 'Project', icon: FolderKanban },
    { type: 'REVIEW', label: 'Review', icon: NotebookPen },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-fade-in">
      <div className="w-full max-w-lg bg-white dark:bg-stone-900 rounded-3xl shadow-2xl border border-stone-200 dark:border-stone-800 overflow-hidden">
        {/* Header Tabs */}
        <div className="p-4 border-b border-stone-100 dark:border-stone-800 flex items-center justify-between bg-stone-50/50 dark:bg-stone-900/50">
          <h3 className="font-bold text-stone-900 dark:text-stone-100 text-base">Quick Add to LifeOS</h3>
          <button onClick={onClose} className="p-1 text-stone-400 hover:text-stone-600 dark:hover:text-stone-200 rounded-lg">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-2 border-b border-stone-100 dark:border-stone-800 bg-stone-50/30 dark:bg-stone-950/30 overflow-x-auto flex gap-1">
          {tabs.map((tab) => (
            <button
              key={tab.type}
              onClick={() => setActiveType(tab.type)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
                activeType === tab.type
                  ? 'bg-teal-600 text-white shadow-sm'
                  : 'text-stone-600 dark:text-stone-400 hover:bg-stone-200/60 dark:hover:bg-stone-800'
              }`}
            >
              <tab.icon className="w-3.5 h-3.5" />
              <span>{tab.label}</span>
            </button>
          ))}
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          {activeType !== 'HEALTH' && activeType !== 'REVIEW' && (
            <div>
              <label className="block text-xs font-bold text-stone-500 uppercase tracking-wider mb-1.5">Title / Name</label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder={`Enter ${activeType.toLowerCase()} title...`}
                className="w-full px-4 py-2.5 rounded-xl border border-stone-200 dark:border-stone-700 bg-white dark:bg-stone-800 text-stone-900 dark:text-stone-100 focus:ring-2 focus:ring-teal-500 focus:outline-none text-sm"
              />
            </div>
          )}

          {activeType === 'HEALTH' && (
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-stone-500 uppercase tracking-wider mb-1.5">Health Log Type</label>
                <div className="grid grid-cols-3 gap-2">
                  {(['EXERCISE', 'WATER', 'SLEEP'] as const).map((ht) => (
                    <button
                      key={ht}
                      type="button"
                      onClick={() => setHealthType(ht)}
                      className={`py-2 px-3 rounded-xl border text-xs font-bold transition-all ${
                        healthType === ht
                          ? 'bg-teal-50 dark:bg-teal-950 text-teal-700 dark:text-teal-300 border-teal-500'
                          : 'border-stone-200 dark:border-stone-800 text-stone-600 dark:text-stone-400'
                      }`}
                    >
                      {ht}
                    </button>
                  ))}
                </div>
              </div>

              {healthType === 'EXERCISE' && (
                <div>
                  <label className="block text-xs font-bold text-stone-500 uppercase tracking-wider mb-1.5">Workout Name & Duration (Mins)</label>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g., Running, Gym workout..."
                    className="w-full mb-2 px-4 py-2 rounded-xl border border-stone-200 dark:border-stone-700 bg-white dark:bg-stone-800 text-sm"
                  />
                  <input
                    type="number"
                    value={durationMins}
                    onChange={(e) => setDurationMins(Number(e.target.value))}
                    className="w-full px-4 py-2 rounded-xl border border-stone-200 dark:border-stone-700 bg-white dark:bg-stone-800 text-sm"
                  />
                </div>
              )}

              {healthType === 'WATER' && (
                <div>
                  <label className="block text-xs font-bold text-stone-500 uppercase tracking-wider mb-1.5">Water Intake (mL)</label>
                  <input
                    type="number"
                    step="50"
                    value={waterMl}
                    onChange={(e) => setWaterMl(Number(e.target.value))}
                    className="w-full px-4 py-2 rounded-xl border border-stone-200 dark:border-stone-700 bg-white dark:bg-stone-800 text-sm"
                  />
                </div>
              )}

              {healthType === 'SLEEP' && (
                <div>
                  <label className="block text-xs font-bold text-stone-500 uppercase tracking-wider mb-1.5">Sleep Duration (Hours)</label>
                  <input
                    type="number"
                    step="0.5"
                    value={sleepHours}
                    onChange={(e) => setSleepHours(Number(e.target.value))}
                    className="w-full px-4 py-2 rounded-xl border border-stone-200 dark:border-stone-700 bg-white dark:bg-stone-800 text-sm"
                  />
                </div>
              )}
            </div>
          )}

          {activeType === 'STUDY' && (
            <div>
              <label className="block text-xs font-bold text-stone-500 uppercase tracking-wider mb-1.5">Study Duration (Minutes)</label>
              <input
                type="number"
                value={durationMins}
                onChange={(e) => setDurationMins(Number(e.target.value))}
                className="w-full px-4 py-2 rounded-xl border border-stone-200 dark:border-stone-700 bg-white dark:bg-stone-800 text-sm"
              />
            </div>
          )}

          {activeType === 'REVIEW' && (
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-stone-500 uppercase tracking-wider mb-1">Mood Rating (1-5)</label>
                <input
                  type="range"
                  min="1"
                  max="5"
                  value={moodRating}
                  onChange={(e) => setMoodRating(Number(e.target.value))}
                  className="w-full accent-teal-600"
                />
                <span className="text-xs font-bold text-teal-600 dark:text-teal-400">{moodRating} / 5</span>
              </div>
              <div>
                <label className="block text-xs font-bold text-stone-500 uppercase tracking-wider mb-1">Today's Key Win</label>
                <input
                  type="text"
                  value={wins}
                  onChange={(e) => setWins(e.target.value)}
                  placeholder="What went well today?"
                  className="w-full px-4 py-2 rounded-xl border border-stone-200 dark:border-stone-700 bg-white dark:bg-stone-800 text-sm"
                />
              </div>
            </div>
          )}

          <div>
            <label className="block text-xs font-bold text-stone-500 uppercase tracking-wider mb-1.5">Notes / Description</label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Add details..."
              className="w-full px-4 py-2 rounded-xl border border-stone-200 dark:border-stone-700 bg-white dark:bg-stone-800 text-stone-900 dark:text-stone-100 focus:ring-2 focus:ring-teal-500 focus:outline-none text-sm resize-none"
            />
          </div>

          <div className="pt-2 flex justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl border border-stone-200 dark:border-stone-700 text-stone-600 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800 text-sm font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-5 py-2 rounded-xl bg-teal-600 text-white font-bold text-sm shadow-md hover:bg-teal-700 disabled:opacity-50 transition-colors"
            >
              {loading ? 'Adding...' : 'Add Item'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
