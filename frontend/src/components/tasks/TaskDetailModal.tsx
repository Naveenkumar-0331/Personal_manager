import React, { useState } from 'react';
import { Modal } from '../common/Modal';
import { Task, Category, Priority, TaskStatus, RecurringRule } from '../../types';
import { apiRequest } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { Gift, Trash2 } from 'lucide-react';

interface TaskDetailModalProps {
  isOpen: boolean;
  task: Task;
  onClose: () => void;
  onUpdated: () => void;
}

export const TaskDetailModal: React.FC<TaskDetailModalProps> = ({
  isOpen,
  task,
  onClose,
  onUpdated,
}) => {
  const { showSuccess, showError } = useToast();
  const [title, setTitle] = useState(task.title);
  const [description, setDescription] = useState(task.description || '');
  const [category, setCategory] = useState<Category>(task.category);
  const [priority, setPriority] = useState<Priority>(task.priority);
  const [status, setStatus] = useState<TaskStatus>(task.status);
  const [dueDate, setDueDate] = useState(task.dueDate || '');
  const [recurringRule, setRecurringRule] = useState<RecurringRule>(task.recurringRule || 'NONE');

  const [monetaryRewardAmount, setMonetaryRewardAmount] = useState(
    task.monetaryRewardAmount ? String(task.monetaryRewardAmount) : ''
  );
  const [nonMonetaryRewardName, setNonMonetaryRewardName] = useState(task.nonMonetaryRewardName || '');

  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      await apiRequest(`/tasks/${task.id}`, {
        method: 'PUT',
        body: JSON.stringify({
          ...task,
          title: title.trim(),
          description: description.trim() || undefined,
          category,
          priority,
          status,
          dueDate: dueDate || undefined,
          recurringRule,
          monetaryRewardAmount: monetaryRewardAmount ? parseFloat(monetaryRewardAmount) : undefined,
          nonMonetaryRewardName: nonMonetaryRewardName.trim() || undefined,
        }),
      });

      showSuccess('Task Updated', 'Changes saved successfully.');
      onUpdated();
      onClose();
    } catch (err: any) {
      showError('Failed to update task', err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm('Are you sure you want to delete this task?')) return;
    try {
      await apiRequest(`/tasks/${task.id}`, { method: 'DELETE' });
      showSuccess('Task Deleted');
      onUpdated();
      onClose();
    } catch (err: any) {
      showError('Failed to delete', err.message);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Task Details & Edit" subtitle={`ID: ${task.id}`}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-xs font-bold text-stone-700 dark:text-stone-300 uppercase tracking-wider mb-1">
            Task Title
          </label>
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full px-4 py-3 bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 rounded-xl text-stone-900 dark:text-stone-100 text-sm font-medium focus:ring-2 focus:ring-teal-500 focus:outline-none"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-[10px] font-bold text-stone-500 uppercase tracking-wider mb-1">Status</label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as TaskStatus)}
              className="w-full px-3 py-2 bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 rounded-xl text-xs"
            >
              <option value="TO_DO">To Do</option>
              <option value="IN_PROGRESS">In Progress</option>
              <option value="COMPLETED">Completed</option>
              <option value="CANCELLED">Cancelled</option>
            </select>
          </div>

          <div>
            <label className="block text-[10px] font-bold text-stone-500 uppercase tracking-wider mb-1">Due Date</label>
            <input
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              className="w-full px-3 py-2 bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 rounded-xl text-xs"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-[10px] font-bold text-stone-500 uppercase tracking-wider mb-1">Category</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as Category)}
              className="w-full px-3 py-2 bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 rounded-xl text-xs"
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
              className="w-full px-3 py-2 bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 rounded-xl text-xs"
            >
              <option value="LOW">Low</option>
              <option value="MEDIUM">Medium</option>
              <option value="HIGH">High</option>
              <option value="URGENT">Urgent</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-[10px] font-bold text-stone-500 uppercase mb-1">Notes & Description</label>
          <textarea
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full px-3 py-2 bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 rounded-xl text-xs"
          />
        </div>

        {/* Reward section */}
        <div className="bg-amber-50/60 dark:bg-amber-950/40 p-3 rounded-xl border border-amber-200/60 space-y-2">
          <p className="text-xs font-bold text-amber-800 dark:text-amber-300 flex items-center gap-1">
            <Gift className="w-4 h-4" /> Completion Rewards
          </p>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-[10px] text-stone-600 dark:text-stone-400">Monetary Reward (₹)</label>
              <input
                type="number"
                step="0.01"
                value={monetaryRewardAmount}
                onChange={(e) => setMonetaryRewardAmount(e.target.value)}
                className="w-full px-2.5 py-1.5 bg-white dark:bg-stone-800 border border-stone-200 dark:border-stone-700 rounded-lg text-xs"
              />
            </div>
            <div>
              <label className="block text-[10px] text-stone-600 dark:text-stone-400">Non-Monetary Reward</label>
              <input
                type="text"
                value={nonMonetaryRewardName}
                onChange={(e) => setNonMonetaryRewardName(e.target.value)}
                className="w-full px-2.5 py-1.5 bg-white dark:bg-stone-800 border border-stone-200 dark:border-stone-700 rounded-lg text-xs"
              />
            </div>
          </div>
          {task.rewardIssued && (
            <p className="text-[10px] text-emerald-700 font-bold">
              ✓ Reward already credited to wallet for this completion event.
            </p>
          )}
        </div>

        <div className="flex items-center justify-between pt-4 border-t border-stone-100 dark:border-stone-800">
          <button
            type="button"
            onClick={handleDelete}
            className="px-3.5 py-2 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/50 rounded-xl text-xs font-semibold flex items-center gap-1"
          >
            <Trash2 className="w-4 h-4" /> Delete Task
          </button>

          <div className="flex items-center gap-2">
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
              {isSubmitting ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </div>
      </form>
    </Modal>
  );
};
