import { todayISO } from '../../lib/date';
import { format } from 'date-fns';
import React, { useState, useEffect } from 'react';
import { Modal } from '../common/Modal';
import { Category, Priority, RecurringRule, Goal } from '../../types';
import { apiRequest } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { Gift, Plus, Trash2, Calendar as CalendarIcon, Clock, Sparkles } from 'lucide-react';

interface TaskQuickAddModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreated: () => void;
  initialDueDate?: string;
}

export const TaskQuickAddModal: React.FC<TaskQuickAddModalProps> = ({
  isOpen,
  onClose,
  onCreated,
  initialDueDate,
}) => {
  const { showSuccess, showError } = useToast();
  const [activeTab, setActiveTab] = useState<'general' | 'rewards' | 'advanced'>('general');

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<Category>('PERSONAL');
  const [priority, setPriority] = useState<Priority>('MEDIUM');
  const [dueDate, setDueDate] = useState<string>(initialDueDate || todayISO());
  const [startDate, setStartDate] = useState<string>('');
  const [scheduledTime, setScheduledTime] = useState<string>('');
  const [estimatedDurationMinutes, setEstimatedDurationMinutes] = useState<string>('30');
  const [recurringRule, setRecurringRule] = useState<RecurringRule>('NONE');
  const [linkedGoalId, setLinkedGoalId] = useState<string>('');
  const [tags, setTags] = useState<string>('');

  // Rewards
  const [monetaryRewardAmount, setMonetaryRewardAmount] = useState<string>('');
  const [monetaryRewardCurrency, setMonetaryRewardCurrency] = useState<string>('INR');
  const [monetaryRewardNote, setMonetaryRewardNote] = useState<string>('');
  const [nonMonetaryRewardName, setNonMonetaryRewardName] = useState<string>('');
  const [nonMonetaryRewardEmoji, setNonMonetaryRewardEmoji] = useState<string>('🎁');

  // Subtasks
  const [subtasks, setSubtasks] = useState<{ title: string; completed: boolean }[]>([]);
  const [newSubtaskTitle, setNewSubtaskTitle] = useState('');

  const [goals, setGoals] = useState<Goal[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (isOpen) {
      apiRequest<Goal[]>('/goals').then(setGoals).catch(() => {});
      if (initialDueDate) setDueDate(initialDueDate);
    }
  }, [isOpen, initialDueDate]);

  const setQuickDate = (type: 'today' | 'tomorrow' | 'nextWeek') => {
    const d = new Date();
    if (type === 'tomorrow') d.setDate(d.getDate() + 1);
    else if (type === 'nextWeek') d.setDate(d.getDate() + 7);
    setDueDate(format(d, 'yyyy-MM-dd'));
  };

  const handleAddSubtask = () => {
    if (newSubtaskTitle.trim()) {
      setSubtasks([...subtasks, { title: newSubtaskTitle.trim(), completed: false }]);
      setNewSubtaskTitle('');
    }
  };

  const handleSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!title.trim()) {
      showError('Validation Error', 'Task title is required');
      return;
    }

    setIsSubmitting(true);
    try {
      await apiRequest('/tasks', {
        method: 'POST',
        body: JSON.stringify({
          title: title.trim(),
          description: description.trim() || undefined,
          category,
          priority,
          dueDate: dueDate || undefined,
          startDate: startDate || undefined,
          scheduledTime: scheduledTime || undefined,
          estimatedDurationMinutes: estimatedDurationMinutes ? parseInt(estimatedDurationMinutes) : undefined,
          recurringRule,
          linkedGoalId: linkedGoalId || undefined,
          monetaryRewardAmount: monetaryRewardAmount ? parseFloat(monetaryRewardAmount) : undefined,
          monetaryRewardCurrency,
          monetaryRewardNote: monetaryRewardNote.trim() || undefined,
          nonMonetaryRewardName: nonMonetaryRewardName.trim() || undefined,
          nonMonetaryRewardEmoji,
          tags: tags.trim() || undefined,
          subtasks,
        }),
      });

      showSuccess('Task Created', 'Saved to your task list');
      onCreated();
      resetForm();
      onClose();
    } catch (err: any) {
      showError('Failed to create task', err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const resetForm = () => {
    setTitle('');
    setDescription('');
    setCategory('PERSONAL');
    setPriority('MEDIUM');
    setDueDate(todayISO());
    setStartDate('');
    setScheduledTime('');
    setEstimatedDurationMinutes('30');
    setRecurringRule('NONE');
    setLinkedGoalId('');
    setTags('');
    setMonetaryRewardAmount('');
    setMonetaryRewardCurrency('INR');
    setMonetaryRewardNote('');
    setNonMonetaryRewardName('');
    setNonMonetaryRewardEmoji('🎁');
    setSubtasks([]);
    setActiveTab('general');
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Create New Task" subtitle="Fast task creation with progressive options">
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Tab Navigation */}
        <div className="flex items-center gap-1 bg-stone-100 dark:bg-stone-800 p-1 rounded-xl text-xs font-bold">
          <button
            type="button"
            onClick={() => setActiveTab('general')}
            className={`flex-1 py-1.5 rounded-lg transition-all ${
              activeTab === 'general' ? 'bg-white dark:bg-stone-900 text-stone-900 dark:text-stone-100 shadow-sm' : 'text-stone-500'
            }`}
          >
            Basic Info
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('rewards')}
            className={`flex-1 py-1.5 rounded-lg transition-all flex items-center justify-center gap-1 ${
              activeTab === 'rewards' ? 'bg-white dark:bg-stone-900 text-amber-600 dark:text-amber-400 shadow-sm' : 'text-stone-500'
            }`}
          >
            <Gift className="w-3.5 h-3.5" /> Rewards & Perks
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('advanced')}
            className={`flex-1 py-1.5 rounded-lg transition-all ${
              activeTab === 'advanced' ? 'bg-white dark:bg-stone-900 text-stone-900 dark:text-stone-100 shadow-sm' : 'text-stone-500'
            }`}
          >
            Subtasks & Goal
          </button>
        </div>

        {/* TAB 1: GENERAL */}
        {activeTab === 'general' && (
          <div className="space-y-4 animate-in fade-in duration-150">
            <div>
              <label className="block text-xs font-bold text-stone-700 dark:text-stone-300 uppercase tracking-wider mb-1">
                Task Title <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                required
                autoFocus
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                onKeyDown={(e) => {
                  if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') handleSubmit();
                }}
                placeholder="e.g. Complete component design review"
                className="w-full px-4 py-3 bg-stone-50 dark:bg-stone-800/80 border border-stone-200 dark:border-stone-700 rounded-xl text-stone-900 dark:text-stone-100 text-sm font-medium focus:ring-2 focus:ring-teal-500 focus:outline-none"
              />
            </div>

            {/* Quick Date Chips */}
            <div>
              <label className="block text-[10px] font-bold text-stone-500 uppercase tracking-wider mb-1.5">Due Date Presets</label>
              <div className="flex items-center gap-2 mb-2">
                <button
                  type="button"
                  onClick={() => setQuickDate('today')}
                  className="px-3 py-1 bg-stone-100 dark:bg-stone-800 hover:bg-teal-50 dark:hover:bg-teal-950 text-stone-700 dark:text-stone-300 font-bold text-xs rounded-lg"
                >
                  Today
                </button>
                <button
                  type="button"
                  onClick={() => setQuickDate('tomorrow')}
                  className="px-3 py-1 bg-stone-100 dark:bg-stone-800 hover:bg-teal-50 dark:hover:bg-teal-950 text-stone-700 dark:text-stone-300 font-bold text-xs rounded-lg"
                >
                  Tomorrow
                </button>
                <button
                  type="button"
                  onClick={() => setQuickDate('nextWeek')}
                  className="px-3 py-1 bg-stone-100 dark:bg-stone-800 hover:bg-teal-50 dark:hover:bg-teal-950 text-stone-700 dark:text-stone-300 font-bold text-xs rounded-lg"
                >
                  +7 Days
                </button>
              </div>
              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="w-full px-3 py-2 bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 rounded-xl text-xs text-stone-900 dark:text-stone-100"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[10px] font-bold text-stone-500 uppercase tracking-wider mb-1">Category</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as Category)}
                  className="w-full px-3 py-2 bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 rounded-xl text-xs text-stone-900 dark:text-stone-100"
                >
                  <option value="WORK">Work</option>
                  <option value="STUDY">Study</option>
                  <option value="PERSONAL">Personal</option>
                  <option value="HEALTH">Health</option>
                  <option value="FINANCE">Finance</option>
                  <option value="OTHER">Other</option>
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-stone-500 uppercase tracking-wider mb-1">Priority</label>
                <select
                  value={priority}
                  onChange={(e) => setPriority(e.target.value as Priority)}
                  className="w-full px-3 py-2 bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 rounded-xl text-xs text-stone-900 dark:text-stone-100"
                >
                  <option value="LOW">Low</option>
                  <option value="MEDIUM">Medium</option>
                  <option value="HIGH">High</option>
                  <option value="URGENT">Urgent</option>
                </select>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: REWARDS */}
        {activeTab === 'rewards' && (
          <div className="space-y-4 bg-amber-50/50 dark:bg-amber-950/20 p-4 rounded-2xl border border-amber-200/60 dark:border-amber-900/40 animate-in fade-in duration-150">
            <div className="flex items-center gap-2 text-amber-800 dark:text-amber-300 font-bold text-xs">
              <Gift className="w-4 h-4" />
              <span>Configure Completion Rewards</span>
            </div>

            <div>
              <label className="block text-[10px] font-bold text-stone-600 dark:text-stone-300 uppercase mb-1">
                Monetary Reward (₹)
              </label>
              {/* Presets */}
              <div className="flex items-center gap-2 mb-2">
                {['50', '100', '250', '500'].map((amt) => (
                  <button
                    key={amt}
                    type="button"
                    onClick={() => setMonetaryRewardAmount(amt)}
                    className="px-2.5 py-1 bg-white dark:bg-stone-800 hover:bg-amber-100 border border-amber-200 text-stone-800 dark:text-stone-200 font-bold text-xs rounded-lg"
                  >
                    +₹{amt}
                  </button>
                ))}
              </div>
              <input
                type="number"
                step="0.01"
                value={monetaryRewardAmount}
                onChange={(e) => setMonetaryRewardAmount(e.target.value)}
                placeholder="e.g. 100"
                className="w-full px-3 py-2 bg-white dark:bg-stone-800 border border-stone-200 dark:border-stone-700 rounded-xl text-xs"
              />
            </div>

            <div>
              <label className="block text-[10px] font-bold text-stone-600 dark:text-stone-300 uppercase mb-1">
                Non-Monetary Reward Perk
              </label>
              <input
                type="text"
                value={nonMonetaryRewardName}
                onChange={(e) => setNonMonetaryRewardName(e.target.value)}
                placeholder="e.g. 1 hour gaming, watch a movie, order favorite meal"
                className="w-full px-3 py-2 bg-white dark:bg-stone-800 border border-stone-200 dark:border-stone-700 rounded-xl text-xs"
              />
            </div>
          </div>
        )}

        {/* TAB 3: ADVANCED */}
        {activeTab === 'advanced' && (
          <div className="space-y-4 animate-in fade-in duration-150">
            <div>
              <label className="block text-[10px] font-bold text-stone-500 uppercase mb-1">Notes & Description</label>
              <textarea
                rows={2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Detailed instructions or reference links..."
                className="w-full px-3 py-2 bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 rounded-xl text-xs"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[10px] font-bold text-stone-500 uppercase mb-1">Link to Goal</label>
                <select
                  value={linkedGoalId}
                  onChange={(e) => setLinkedGoalId(e.target.value)}
                  className="w-full px-3 py-2 bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 rounded-xl text-xs"
                >
                  <option value="">None (Standalone Task)</option>
                  {goals.map((g) => (
                    <option key={g.id} value={g.id}>{g.title} ({g.horizon})</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-stone-500 uppercase mb-1">Recurring Schedule</label>
                <select
                  value={recurringRule}
                  onChange={(e) => setRecurringRule(e.target.value as RecurringRule)}
                  className="w-full px-3 py-2 bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 rounded-xl text-xs"
                >
                  <option value="NONE">Does not repeat</option>
                  <option value="DAILY">Daily</option>
                  <option value="WEEKLY">Weekly</option>
                  <option value="MONTHLY">Monthly</option>
                </select>
              </div>
            </div>

            {/* Subtasks */}
            <div>
              <label className="block text-[10px] font-bold text-stone-500 uppercase mb-1">Subtasks Checklist</label>
              <div className="flex gap-2 mb-2">
                <input
                  type="text"
                  value={newSubtaskTitle}
                  onChange={(e) => setNewSubtaskTitle(e.target.value)}
                  onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); handleAddSubtask(); } }}
                  placeholder="Add subtask step..."
                  className="flex-1 px-3 py-1.5 bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 rounded-lg text-xs"
                />
                <button
                  type="button"
                  onClick={handleAddSubtask}
                  className="px-3 py-1.5 bg-stone-200 dark:bg-stone-700 text-stone-800 dark:text-stone-200 font-bold rounded-lg text-xs"
                >
                  Add
                </button>
              </div>
              {subtasks.length > 0 && (
                <div className="space-y-1 max-h-32 overflow-y-auto">
                  {subtasks.map((st, i) => (
                    <div key={i} className="flex items-center justify-between bg-stone-50 dark:bg-stone-800 px-3 py-1.5 rounded-lg text-xs">
                      <span>• {st.title}</span>
                      <button type="button" onClick={() => setSubtasks(subtasks.filter((_, idx) => idx !== i))} className="text-rose-500">
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Modal Action Buttons */}
        <div className="flex items-center justify-between pt-4 border-t border-stone-100 dark:border-stone-800">
          <span className="text-[11px] text-stone-400 font-medium hidden sm:inline">Press Cmd+Enter to save</span>
          <div className="flex items-center gap-2 ml-auto">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-semibold text-stone-600 dark:text-stone-400 hover:bg-stone-100 dark:hover:bg-stone-800 rounded-xl"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-5 py-2.5 bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs rounded-xl shadow-md disabled:opacity-50 transition-all"
            >
              {isSubmitting ? 'Saving...' : 'Create Task'}
            </button>
          </div>
        </div>
      </form>
    </Modal>
  );
};
