import React, { useState } from 'react';
import { Modal } from '../common/Modal';
import { apiRequest } from '../../services/api';
import { useToast } from '../../context/ToastContext';

interface AdjustmentModalProps {
  isOpen: boolean;
  onClose: () => void;
  currency: string;
  onAdjusted: () => void;
}

export const AdjustmentModal: React.FC<AdjustmentModalProps> = ({
  isOpen,
  onClose,
  currency,
  onAdjusted,
}) => {
  const { showSuccess, showError } = useToast();
  const [amount, setAmount] = useState('');
  const [reason, setReason] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const numAmount = parseFloat(amount);
    if (isNaN(numAmount) || numAmount === 0) {
      showError('Validation Error', 'Please enter a non-zero adjustment amount (+ or -)');
      return;
    }
    if (!reason.trim()) {
      showError('Validation Error', 'Reason for adjustment is required for audit history');
      return;
    }

    setIsSubmitting(true);
    try {
      await apiRequest('/rewards/adjust', {
        method: 'POST',
        body: JSON.stringify({
          amount: numAmount,
          currency,
          reason: reason.trim(),
        }),
      });

      showSuccess('Balance Adjusted', 'Reward balance adjustment recorded in audit ledger.');
      onAdjusted();
      setAmount('');
      setReason('');
      onClose();
    } catch (err: any) {
      showError('Adjustment Failed', err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Manual Reward Balance Adjustment"
      subtitle="Auditable manual ledger entry (+ for bonus credit, - for correction)"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-xs font-bold text-stone-700 dark:text-stone-300 uppercase tracking-wider mb-1">
            Adjustment Amount (Positive or Negative) <span className="text-rose-500">*</span>
          </label>
          <input
            type="number"
            step="0.01"
            required
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="e.g. +500 or -100"
            className="w-full px-4 py-3 bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 rounded-xl text-stone-900 dark:text-stone-100 text-sm font-medium focus:ring-2 focus:ring-teal-500 focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-stone-700 dark:text-stone-300 uppercase tracking-wider mb-1">
            Reason for Adjustment <span className="text-rose-500">*</span>
          </label>
          <input
            type="text"
            required
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="e.g. Bonus for completing major milestone early"
            className="w-full px-4 py-3 bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 rounded-xl text-stone-900 dark:text-stone-100 text-sm font-medium focus:ring-2 focus:ring-teal-500 focus:outline-none"
          />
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
            {isSubmitting ? 'Recording...' : 'Record Adjustment'}
          </button>
        </div>
      </form>
    </Modal>
  );
};
