import React, { useState } from 'react';
import { Modal } from '../common/Modal';
import { apiRequest } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { Gift, AlertTriangle } from 'lucide-react';

interface RedeemRewardModalProps {
  isOpen: boolean;
  onClose: () => void;
  availableBalance: number;
  currency: string;
  onRedeemed: () => void;
}

export const RedeemRewardModal: React.FC<RedeemRewardModalProps> = ({
  isOpen,
  onClose,
  availableBalance,
  currency,
  onRedeemed,
}) => {
  const { showSuccess, showError } = useToast();
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const numAmount = parseFloat(amount);
    if (isNaN(numAmount) || numAmount <= 0) {
      showError('Validation Error', 'Please enter a valid amount');
      return;
    }
    if (numAmount > availableBalance) {
      showError('Insufficient Balance', `Requested ${currency} ${numAmount} exceeds available balance ${currency} ${availableBalance}`);
      return;
    }
    if (!description.trim()) {
      showError('Validation Error', 'Description / treat note is required');
      return;
    }

    setIsSubmitting(true);
    try {
      await apiRequest('/rewards/redeem', {
        method: 'POST',
        body: JSON.stringify({
          amount: numAmount,
          currency,
          description: description.trim(),
        }),
      });

      showSuccess('Reward Redeemed!', `Enjoy your reward! ${currency} ${numAmount} recorded as redeemed.`);
      onRedeemed();
      setAmount('');
      setDescription('');
      onClose();
    } catch (err: any) {
      showError('Redemption Failed', err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Redeem Personal Reward"
      subtitle="Mark earned motivational rewards as redeemed for a personal treat"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="bg-emerald-50 dark:bg-emerald-950/40 p-4 rounded-xl border border-emerald-200/60 dark:border-emerald-800">
          <p className="text-xs text-stone-600 dark:text-stone-300">Available Reward Balance</p>
          <p className="text-2xl font-extrabold text-emerald-700 dark:text-emerald-300 mt-0.5">
            {currency === 'INR' ? '₹' : currency} {availableBalance.toLocaleString()}
          </p>
        </div>

        <div>
          <label className="block text-xs font-bold text-stone-700 dark:text-stone-300 uppercase tracking-wider mb-1">
            Redemption Amount ({currency}) <span className="text-rose-500">*</span>
          </label>
          <input
            type="number"
            step="0.01"
            required
            max={availableBalance}
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="e.g. 200"
            className="w-full px-4 py-3 bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 rounded-xl text-stone-900 dark:text-stone-100 text-sm font-medium focus:ring-2 focus:ring-teal-500 focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-stone-700 dark:text-stone-300 uppercase tracking-wider mb-1">
            What are you treating yourself to? <span className="text-rose-500">*</span>
          </label>
          <input
            type="text"
            required
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="e.g. Bought a favorite book, enjoyed coffee & dessert"
            className="w-full px-4 py-3 bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 rounded-xl text-stone-900 dark:text-stone-100 text-sm font-medium focus:ring-2 focus:ring-teal-500 focus:outline-none"
          />
        </div>

        <div className="flex items-start gap-2 bg-amber-50 dark:bg-amber-950/30 p-3 rounded-xl border border-amber-200/50 text-[11px] text-amber-800 dark:text-amber-300 leading-tight">
          <AlertTriangle className="w-4 h-4 shrink-0 text-amber-600 mt-0.5" />
          <span>
            Note: Reward Wallet tracks personal motivational rewards. Redeeming an amount records a treat enjoyed and updates your reward balance.
          </span>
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
            className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-md disabled:opacity-50 transition-all"
          >
            {isSubmitting ? 'Processing...' : 'Confirm Redemption'}
          </button>
        </div>
      </form>
    </Modal>
  );
};
