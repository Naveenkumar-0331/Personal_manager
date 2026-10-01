import React, { useState } from 'react';
import { Modal } from '../common/Modal';
import { RewardTargetType } from '../../types';
import { apiRequest } from '../../services/api';
import { useToast } from '../../context/ToastContext';

interface RewardTargetModalProps {
  isOpen: boolean;
  onClose: () => void;
  currency: string;
  onCreated: () => void;
}

export const RewardTargetModal: React.FC<RewardTargetModalProps> = ({
  isOpen,
  onClose,
  currency,
  onCreated,
}) => {
  const { showSuccess, showError } = useToast();
  const [title, setTitle] = useState('');
  const [targetType, setTargetType] = useState<RewardTargetType>('MONETARY_SAVINGS');
  const [targetAmount, setTargetAmount] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const num = parseFloat(targetAmount);
    if (!title.trim()) {
      showError('Validation Error', 'Target title is required');
      return;
    }
    if (isNaN(num) || num <= 0) {
      showError('Validation Error', 'Target amount must be greater than 0');
      return;
    }

    setIsSubmitting(true);
    try {
      await apiRequest('/rewards/targets', {
        method: 'POST',
        body: JSON.stringify({
          title: title.trim(),
          targetType,
          targetAmount: num,
        }),
      });

      showSuccess('Reward Target Created', 'Your new savings target is now tracked.');
      onCreated();
      setTitle('');
      setTargetAmount('');
      onClose();
    } catch (err: any) {
      showError('Failed to create target', err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Create Reward Savings Target"
      subtitle="Set a goal to accumulate earned rewards for a future purchase or treat"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-xs font-bold text-stone-700 dark:text-stone-300 uppercase tracking-wider mb-1">
            Target Title <span className="text-rose-500">*</span>
          </label>
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Save ₹5,000 for new gadget / Earn 20 hours leisure"
            className="w-full px-4 py-3 bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 rounded-xl text-stone-900 dark:text-stone-100 text-sm font-medium focus:ring-2 focus:ring-teal-500 focus:outline-none"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-[10px] font-bold text-stone-500 uppercase tracking-wider mb-1">Target Type</label>
            <select
              value={targetType}
              onChange={(e) => setTargetType(e.target.value as RewardTargetType)}
              className="w-full px-3 py-2 bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 rounded-xl text-xs"
            >
              <option value="MONETARY_SAVINGS">Monetary Savings ({currency})</option>
              <option value="NON_MONETARY_COUNT">Non-Monetary Reward Count</option>
            </select>
          </div>

          <div>
            <label className="block text-[10px] font-bold text-stone-500 uppercase tracking-wider mb-1">Target Amount</label>
            <input
              type="number"
              step="0.01"
              required
              value={targetAmount}
              onChange={(e) => setTargetAmount(e.target.value)}
              placeholder="e.g. 5000"
              className="w-full px-3 py-2 bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 rounded-xl text-xs"
            />
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 pt-3 border-t border-stone-100 dark:border-stone-800">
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
            {isSubmitting ? 'Creating...' : 'Save Target'}
          </button>
        </div>
      </form>
    </Modal>
  );
};
