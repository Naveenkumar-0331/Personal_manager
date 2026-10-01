import React, { useState, useEffect } from 'react';
import { Modal } from '../common/Modal';
import { Category, Priority, RecurringRule, Goal } from '../../types';
import { apiRequest } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { ChevronDown, ChevronUp, Gift, Plus, Trash2 } from 'lucide-react';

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
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<Category>('PERSONAL');
  const [priority, setPriority] = useState<Priority>('MEDIUM');
  const [dueDate, setDueDate] = useState<string>(initialDueDate || new Date().toISOString().split('T')[0]);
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

  // UI state
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [showRewardsSection, setShowRewardsSection] = useState(false);
  const [goals, setGoals] = useState<Goal[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (isOpen) {
      apiRequest<Goal[]>('/goals').then(setGoals).catch(() => {});
      if (initialDueDate) setDueDate(initialDueDate);
    }
  }, [isOpen, initialDueDate]);

  const handleAddSubtask = () => {
    if (newSubtaskTitle.trim()) {
      setSubtasks([...subtasks, { title: newSubtaskTitle.trim(), completed: false }]);
      setNewSubtaskTitle('');
    }
  };

  const handleRemoveSubtask = (index: number) => {
    setSubtasks(subtasks.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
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

      showSuccess('Task Created', 'Your new task has been saved.');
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
    setDueDate(new Date().toISOString().split('T')[0]);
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
    setShowAdvanced(false);
    setShowRewardsSection(false);
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Create New Task" subtitle="Add a quick task or set detailed rewards & subtasks">
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Title (Primary Field) */}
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
            placeholder="e.g. Complete React component refactoring"
            className="w-full px-4 py-3 bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 rounded-xl text-stone-900 dark:text-stone-100 text-sm font-medium focus:ring-2 focus:ring-teal-500 focus:outline-none"
          />
        </div>

        {/* Quick Date, Category & Priority Row */}
        <div className="grid grid-cols-3 gap-2">
          <div>
            <label className="block text-[10px] font-bold text-stone-500 uppercase tracking-wider mb-1">Due Date</label>
            <input
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              className="w-full px-2.5 py-2 bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 rounded-xl text-xs text-stone-900 dark:text-stone-100"
            />
          </div>

          <div>
            <label className="block text-[10px] font-bold text-stone-500 uppercase tracking-wider mb-1">Category</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as Category)}
              className="w-full px-2.5 py-2 bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 rounded-xl text-xs text-stone-900 dark:text-stone-100"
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
              className="w-full px-2.5 py-2 bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 rounded-xl text-xs text-stone-900 dark:text-stone-100"
            >
              <option value="LOW">Low</option>
              <option value="MEDIUM">Medium</option>
              <option value="HIGH">High</option>
              <option value="URGENT">Urgent</option>
            </select>
          </div>
        </div>

        {/* Collapsible Rewards Section Toggle */}
        <div className="border-t border-stone-100 dark:border-stone-800 pt-2">
          <button
            type="button"
            onClick={() => setShowRewardsSection(!showRewardsSection)}
            className="flex items-center justify-between w-full py-2 text-xs font-bold text-amber-700 dark:text-amber-400 hover:opacity-90"
          >
            <span className="flex items-center gap-1.5">
              <Gift className="w-4 h-4" /> Add Completion Reward (Monetary / Non-Monetary)
            </span>
            {showRewardsSection ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>

          {showRewardsSection && (
            <div className="bg-amber-50/50 dark:bg-amber-950/30 border border-amber-200/60 dark:border-amber-900/60 p-3.5 rounded-xl space-y-3 mt-1 animate-in fade-in duration-150">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-bold text-stone-600 dark:text-stone-300 uppercase mb-1">Monetary Reward (₹)</label>
                  <input
                    type="number"
                    step="0.01"
                    value={monetaryRewardAmount}
                    onChange={(e) => setMonetaryRewardAmount(e.target.value)}
                    placeholder="e.g. 200"
                    className="w-full px-3 py-1.5 bg-white dark:bg-stone-800 border border-stone-200 dark:border-stone-700 rounded-lg text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-stone-600 dark:text-stone-300 uppercase mb-1">Non-Monetary Reward</label>
                  <input
                    type="text"
                    value={nonMonetaryRewardName}
                    onChange={(e) => setNonMonetaryRewardName(e.target.value)}
                    placeholder="e.g. 1 hour gaming, watch movie"
                    className="w-full px-3 py-1.5 bg-white dark:bg-stone-800 border border-stone-200 dark:border-stone-700 rounded-lg text-xs"
                  />
                </div>
              </div>
              <p className="text-[10px] text-amber-800 dark:text-amber-300 italic">
                * Rewards are credited to your persistent wallet only upon successful completion.
              </p>
            </div>
          )}
        </div>

        {/* Collapsible Advanced Options Toggle */}
        <div className="border-t border-stone-100 dark:border-stone-800 pt-2">
          <button
            type="button"
            onClick={() => setShowAdvanced(!showAdvanced)}
            className="flex items-center justify-between w-full py-2 text-xs font-semibold text-stone-600 dark:text-stone-400 hover:text-stone-900"
          >
            <span>Advanced Options (Subtasks, Goal Link, Recurrence)</span>
            {showAdvanced ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>

          {showAdvanced && (
            <div className="space-y-3 pt-2 animate-in fade-in duration-150">
              <div>
                <label className="block text-[10px] font-bold text-stone-500 uppercase mb-1">Description</label>
                <textarea
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Notes, instructions or reference links..."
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
                  <label className="block text-[10px] font-bold text-stone-500 uppercase mb-1">Recurring Rule</label>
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

              {/* Subtasks checklist */}
              <div>
                <label className="block text-[10px] font-bold text-stone-500 uppercase mb-1">Subtasks Checklist</label>
                <div className="flex gap-2 mb-2">
                  <input
                    type="text"
                    value={newSubtaskTitle}
                    onChange={(e) => setNewSubtaskTitle(e.target.value)}
                    onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); handleAddSubtask(); } }}
                    placeholder="Add a step..."
                    className="flex-1 px-3 py-1.5 bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 rounded-lg text-xs"
                  />
                  <button
                    type="button"
                    onClick={handleAddSubtask}
                    className="px-3 py-1.5 bg-stone-200 dark:bg-stone-700 text-stone-800 dark:text-stone-200 font-semibold rounded-lg text-xs"
                  >
                    Add
                  </button>
                </div>
                {subtasks.length > 0 && (
                  <div className="space-y-1 max-h-32 overflow-y-auto">
                    {subtasks.map((st, i) => (
                      <div key={i} className="flex items-center justify-between bg-stone-50 dark:bg-stone-800 px-3 py-1.5 rounded-lg text-xs">
                        <span>• {st.title}</span>
                        <button type="button" onClick={() => handleRemoveSubtask(i)} className="text-rose-500">
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Modal Actions */}
        <div className="flex items-center justify-end gap-3 pt-4 border-t border-stone-100 dark:border-stone-800">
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
      </form>
    </Modal>
  );
};
