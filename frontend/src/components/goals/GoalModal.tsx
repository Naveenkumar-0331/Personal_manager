import React, { useState, useEffect } from 'react';
import { Modal } from '../common/Modal';
import { Goal, GoalHorizon, GoalType, GoalStatus, Category } from '../../types';
import { apiRequest } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { Plus, Trash2 } from 'lucide-react';

interface GoalModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreated: () => void;
  goalToEdit?: Goal | null;
}

export const GoalModal: React.FC<GoalModalProps> = ({
  isOpen,
  onClose,
  onCreated,
  goalToEdit,
}) => {
  const { showSuccess, showError } = useToast();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [motivation, setMotivation] = useState('');
  const [horizon, setHorizon] = useState<GoalHorizon>('MONTHLY');
  const [goalType, setGoalType] = useState<GoalType>('TASK_BASED');
  const [startDate, setStartDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [targetDate, setTargetDate] = useState<string>('');
  const [status, setStatus] = useState<GoalStatus>('IN_PROGRESS');
  const [targetValue, setTargetValue] = useState<string>('');
  const [currentValue, setCurrentValue] = useState<string>('');
  const [unit, setUnit] = useState<string>('');
  const [category, setCategory] = useState<Category>('PERSONAL');
  const [milestones, setMilestones] = useState<{ title: string; completed: boolean }[]>([]);
  const [newMilestoneTitle, setNewMilestoneTitle] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (goalToEdit) {
      setTitle(goalToEdit.title);
      setDescription(goalToEdit.description || '');
      setMotivation(goalToEdit.motivation || '');
      setHorizon(goalToEdit.horizon);
      setGoalType(goalToEdit.goalType);
      setStartDate(goalToEdit.startDate);
      setTargetDate(goalToEdit.targetDate || '');
      setStatus(goalToEdit.status);
      setTargetValue(goalToEdit.targetValue ? String(goalToEdit.targetValue) : '');
      setCurrentValue(goalToEdit.currentValue ? String(goalToEdit.currentValue) : '');
      setUnit(goalToEdit.unit || '');
      setCategory(goalToEdit.category || 'PERSONAL');
      setMilestones(goalToEdit.milestones ? goalToEdit.milestones.map((m) => ({ title: m.title, completed: m.completed })) : []);
    } else {
      resetForm();
    }
  }, [goalToEdit, isOpen]);

  const resetForm = () => {
    setTitle('');
    setDescription('');
    setMotivation('');
    setHorizon('MONTHLY');
    setGoalType('TASK_BASED');
    setStartDate(new Date().toISOString().split('T')[0]);
    setTargetDate('');
    setStatus('IN_PROGRESS');
    setTargetValue('');
    setCurrentValue('');
    setUnit('');
    setCategory('PERSONAL');
    setMilestones([]);
    setNewMilestoneTitle('');
  };

  const handleAddMilestone = () => {
    if (newMilestoneTitle.trim()) {
      setMilestones([...milestones, { title: newMilestoneTitle.trim(), completed: false }]);
      setNewMilestoneTitle('');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      showError('Validation Error', 'Goal title is required');
      return;
    }

    setIsSubmitting(true);
    try {
      const body = {
        title: title.trim(),
        description: description.trim() || undefined,
        motivation: motivation.trim() || undefined,
        horizon,
        goalType,
        startDate,
        targetDate: targetDate || undefined,
        status,
        targetValue: targetValue ? parseFloat(targetValue) : undefined,
        currentValue: currentValue ? parseFloat(currentValue) : undefined,
        unit: unit.trim() || undefined,
        category,
        milestones,
      };

      if (goalToEdit) {
        await apiRequest(`/goals/${goalToEdit.id}`, { method: 'PUT', body: JSON.stringify(body) });
        showSuccess('Goal Updated', 'Your goal changes have been saved.');
      } else {
        await apiRequest('/goals', { method: 'POST', body: JSON.stringify(body) });
        showSuccess('Goal Created', 'Your new goal has been saved.');
      }

      onCreated();
      onClose();
    } catch (err: any) {
      showError('Failed to save goal', err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={goalToEdit ? 'Edit Goal' : 'Create New Life Goal'}
      subtitle="Define long-term vision or measurable targets across 5 time horizons"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-xs font-bold text-stone-700 dark:text-stone-300 uppercase tracking-wider mb-1">
            Goal Title <span className="text-rose-500">*</span>
          </label>
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Master Web Development or Read 12 Books"
            className="w-full px-4 py-3 bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 rounded-xl text-stone-900 dark:text-stone-100 text-sm font-medium focus:ring-2 focus:ring-teal-500 focus:outline-none"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-[10px] font-bold text-stone-500 uppercase tracking-wider mb-1">Goal Horizon</label>
            <select
              value={horizon}
              onChange={(e) => setHorizon(e.target.value as GoalHorizon)}
              className="w-full px-3 py-2 bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 rounded-xl text-xs"
            >
              <option value="DAILY">Daily Goal</option>
              <option value="WEEKLY">Weekly Goal</option>
              <option value="MONTHLY">Monthly Goal</option>
              <option value="YEARLY">Yearly Goal</option>
              <option value="LIFETIME">Lifetime Goal</option>
            </select>
          </div>

          <div>
            <label className="block text-[10px] font-bold text-stone-500 uppercase tracking-wider mb-1">Goal Type</label>
            <select
              value={goalType}
              onChange={(e) => setGoalType(e.target.value as GoalType)}
              className="w-full px-3 py-2 bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 rounded-xl text-xs"
            >
              <option value="TASK_BASED">Task-Based (Auto-calculated from linked tasks)</option>
              <option value="MEASURABLE">Measurable (Numeric Target)</option>
            </select>
          </div>
        </div>

        {/* Measurable specific inputs */}
        {goalType === 'MEASURABLE' && (
          <div className="grid grid-cols-3 gap-2 bg-teal-50/50 dark:bg-teal-950/40 p-3 rounded-xl border border-teal-200/50">
            <div>
              <label className="block text-[10px] font-bold text-stone-600 dark:text-stone-300 uppercase mb-1">Target Value</label>
              <input
                type="number"
                step="0.1"
                value={targetValue}
                onChange={(e) => setTargetValue(e.target.value)}
                placeholder="e.g. 50"
                className="w-full px-2.5 py-1.5 bg-white dark:bg-stone-800 border border-stone-200 dark:border-stone-700 rounded-lg text-xs"
              />
            </div>
            <div>
              <label className="block text-[10px] font-bold text-stone-600 dark:text-stone-300 uppercase mb-1">Current Value</label>
              <input
                type="number"
                step="0.1"
                value={currentValue}
                onChange={(e) => setCurrentValue(e.target.value)}
                placeholder="e.g. 10"
                className="w-full px-2.5 py-1.5 bg-white dark:bg-stone-800 border border-stone-200 dark:border-stone-700 rounded-lg text-xs"
              />
            </div>
            <div>
              <label className="block text-[10px] font-bold text-stone-600 dark:text-stone-300 uppercase mb-1">Unit</label>
              <input
                type="text"
                value={unit}
                onChange={(e) => setUnit(e.target.value)}
                placeholder="hours, books, km"
                className="w-full px-2.5 py-1.5 bg-white dark:bg-stone-800 border border-stone-200 dark:border-stone-700 rounded-lg text-xs"
              />
            </div>
          </div>
        )}

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-[10px] font-bold text-stone-500 uppercase tracking-wider mb-1">Start Date</label>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="w-full px-3 py-2 bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 rounded-xl text-xs"
            />
          </div>
          <div>
            <label className="block text-[10px] font-bold text-stone-500 uppercase tracking-wider mb-1">Target Date</label>
            <input
              type="date"
              value={targetDate}
              onChange={(e) => setTargetDate(e.target.value)}
              className="w-full px-3 py-2 bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 rounded-xl text-xs"
            />
          </div>
        </div>

        <div>
          <label className="block text-[10px] font-bold text-stone-500 uppercase mb-1">Motivation & Why</label>
          <textarea
            rows={2}
            value={motivation}
            onChange={(e) => setMotivation(e.target.value)}
            placeholder="Why is achieving this goal important to your life?"
            className="w-full px-3 py-2 bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 rounded-xl text-xs"
          />
        </div>

        {/* Milestones checklist */}
        <div>
          <label className="block text-[10px] font-bold text-stone-500 uppercase mb-1">Milestones</label>
          <div className="flex gap-2 mb-2">
            <input
              type="text"
              value={newMilestoneTitle}
              onChange={(e) => setNewMilestoneTitle(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); handleAddMilestone(); } }}
              placeholder="Add key milestone step..."
              className="flex-1 px-3 py-1.5 bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 rounded-lg text-xs"
            />
            <button
              type="button"
              onClick={handleAddMilestone}
              className="px-3 py-1.5 bg-stone-200 dark:bg-stone-700 text-stone-800 dark:text-stone-200 font-semibold rounded-lg text-xs"
            >
              Add
            </button>
          </div>
          {milestones.length > 0 && (
            <div className="space-y-1 max-h-32 overflow-y-auto">
              {milestones.map((m, i) => (
                <div key={i} className="flex items-center justify-between bg-stone-50 dark:bg-stone-800 px-3 py-1.5 rounded-lg text-xs">
                  <span>🎯 {m.title}</span>
                  <button type="button" onClick={() => setMilestones(milestones.filter((_, idx) => idx !== i))} className="text-rose-500">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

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
            {isSubmitting ? 'Saving...' : goalToEdit ? 'Update Goal' : 'Save Goal'}
          </button>
        </div>
      </form>
    </Modal>
  );
};
