import React, { useState, useEffect } from 'react';
import { RewardWalletSummary, RewardTransaction } from '../types';
import { apiRequest } from '../services/api';
import { useToast } from '../context/ToastContext';
import { Card } from '../components/common/Card';
import { ProgressBar } from '../components/common/ProgressBar';
import { RedeemRewardModal } from '../components/rewards/RedeemRewardModal';
import { AdjustmentModal } from '../components/rewards/AdjustmentModal';
import { RewardTargetModal } from '../components/rewards/RewardTargetModal';
import {
  Award,
  Gift,
  Plus,
  ArrowUpRight,
  ArrowDownLeft,
  CheckCircle2,
  SlidersHorizontal,
  Sparkles,
  Info,
  CreditCard,
  History,
} from 'lucide-react';

export const RewardsPage: React.FC = () => {
  const { showSuccess, showError } = useToast();
  const [summary, setSummary] = useState<RewardWalletSummary | null>(null);
  const [transactions, setTransactions] = useState<RewardTransaction[]>([]);
  const [txFilter, setTxFilter] = useState<string>('ALL');
  const [isLoading, setIsLoading] = useState(true);

  // Modals
  const [isRedeemOpen, setIsRedeemOpen] = useState(false);
  const [isAdjustmentOpen, setIsAdjustmentOpen] = useState(false);
  const [isTargetOpen, setIsTargetOpen] = useState(false);

  const fetchWallet = async () => {
    try {
      const sum = await apiRequest<RewardWalletSummary>('/rewards/summary');
      const txs = await apiRequest<RewardTransaction[]>('/rewards/transactions');
      setSummary(sum);
      setTransactions(txs);
    } catch (err: any) {
      showError('Failed to load wallet', err.message);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchWallet();
  }, []);

  const handleEnjoyNonMonetary = async (txId: string) => {
    try {
      await apiRequest(`/rewards/enjoy/${txId}`, { method: 'POST' });
      showSuccess('Perk Enjoyed!', 'Recorded in your reward history.');
      fetchWallet();
    } catch (err: any) {
      showError('Action failed', err.message);
    }
  };

  const filteredTransactions = transactions.filter((tx) => {
    if (txFilter === 'EARNED') return tx.transactionType === 'EARNED_MONETARY';
    if (txFilter === 'REDEEMED') return tx.transactionType === 'REDEEMED_MONETARY';
    if (txFilter === 'ADJUSTMENT') return tx.transactionType === 'ADJUSTMENT';
    if (txFilter === 'PERKS') return tx.transactionType === 'EARNED_NON_MONETARY' || tx.transactionType === 'ENJOYED_NON_MONETARY';
    return true;
  });

  const curr = summary?.preferredCurrency === 'INR' ? '₹' : (summary?.preferredCurrency || '₹');

  return (
    <div className="space-y-6 pb-24 md:pb-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-extrabold text-stone-900 dark:text-stone-100 tracking-tight flex items-center gap-2">
            <Award className="w-6 h-6 text-amber-500" /> Reward Wallet & Auditable Ledger
          </h2>
          <p className="text-xs text-stone-500">Persistent motivational ledger, treats redemption & perks tracking</p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsAdjustmentOpen(true)}
            className="px-3.5 py-2.5 bg-stone-100 dark:bg-stone-800 hover:bg-stone-200 text-stone-800 dark:text-stone-200 font-bold text-xs rounded-xl flex items-center gap-1.5 transition-all shadow-sm"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" /> Adjust Balance
          </button>
          <button
            onClick={() => setIsRedeemOpen(true)}
            className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-md flex items-center gap-1.5 transition-all"
          >
            <Gift className="w-4 h-4" /> Redeem Reward
          </button>
        </div>
      </div>

      {/* Motivational Disclaimer Banner */}
      <div className="flex items-start gap-3 bg-amber-50/90 dark:bg-amber-950/30 p-4 rounded-2xl border border-amber-200/80 dark:border-amber-900/60 text-xs text-amber-900 dark:text-amber-200 shadow-sm">
        <Info className="w-5 h-5 shrink-0 text-amber-600 mt-0.5" />
        <div className="leading-relaxed">
          <span className="font-bold">Motivational Reward Ledger Notice:</span> Earning monetary rewards records personal treats earned from completing tasks. It is an internal productivity motivator and does not represent real bank deposits or cash transfers.
        </div>
      </div>

      {/* 3 Main Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        {/* Card 1: Available Balance */}
        <Card className="bg-gradient-to-br from-teal-900 via-stone-900 to-slate-900 text-white border-0 shadow-xl relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-teal-500/20 rounded-full blur-2xl pointer-events-none"></div>
          <p className="text-xs font-bold text-teal-300 uppercase tracking-wider">Available Reward Balance</p>
          <p className="text-3xl font-extrabold mt-1">
            {curr} {(summary?.availableMonetaryBalance || 0).toLocaleString()}
          </p>
          <p className="text-[11px] text-stone-300 mt-2 font-medium">Ready to redeem for personal treats</p>
        </Card>

        {/* Card 2: Total Earned */}
        <Card variant="glass">
          <p className="text-xs font-bold text-stone-400 uppercase tracking-wider">Total Monetary Earned</p>
          <p className="text-2xl font-extrabold text-emerald-600 dark:text-emerald-400 mt-1">
            + {curr} {(summary?.totalMonetaryEarned || 0).toLocaleString()}
          </p>
          <p className="text-[11px] text-stone-500 mt-2 font-medium">Accumulated from completed tasks</p>
        </Card>

        {/* Card 3: Total Redeemed */}
        <Card variant="glass">
          <p className="text-xs font-bold text-stone-400 uppercase tracking-wider">Total Redeemed / Spent</p>
          <p className="text-2xl font-extrabold text-stone-900 dark:text-stone-100 mt-1">
            - {curr} {(summary?.totalMonetaryRedeemed || 0).toLocaleString()}
          </p>
          <p className="text-[11px] text-stone-500 mt-2 font-medium">Personal treats enjoyed so far</p>
        </Card>
      </div>

      {/* Reward Savings Targets Grid */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-extrabold text-stone-900 dark:text-stone-100 flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-amber-500" /> Active Reward Savings Targets
          </h3>
          <button
            onClick={() => setIsTargetOpen(true)}
            className="text-xs font-bold text-teal-600 dark:text-teal-400 hover:underline flex items-center gap-1"
          >
            <Plus className="w-3.5 h-3.5" /> Create Target
          </button>
        </div>

        {summary && summary.activeTargets.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {summary.activeTargets.map((target) => (
              <Card key={target.id} variant="glass">
                <div className="flex items-start justify-between">
                  <div>
                    <h4 className="text-sm font-bold text-stone-900 dark:text-stone-100">{target.title}</h4>
                    <p className="text-xs text-stone-500 mt-0.5">
                      {target.targetType === 'MONETARY_SAVINGS'
                        ? `${curr} ${target.currentAmount.toLocaleString()} / ${curr} ${target.targetAmount.toLocaleString()}`
                        : `${target.currentAmount} / ${target.targetAmount} rewards`}
                    </p>
                  </div>
                  <span className="text-xs font-extrabold text-teal-600">{target.progressPercentage}%</span>
                </div>
                <ProgressBar progress={target.progressPercentage || 0} height="h-2" className="mt-3" />
              </Card>
            ))}
          </div>
        ) : (
          <p className="text-xs text-stone-400 bg-stone-50/50 dark:bg-stone-900/40 p-4 rounded-2xl border border-dashed border-stone-200 dark:border-stone-800 text-center">
            No active savings targets. Create a target (e.g. "Save ₹5,000 for headphones") to track your reward savings progress!
          </p>
        )}
      </div>

      {/* Transaction History Ledger */}
      <div className="space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <h3 className="text-base font-extrabold text-stone-900 dark:text-stone-100 flex items-center gap-2">
            <History className="w-5 h-5 text-teal-600" /> Reward Transaction Ledger
          </h3>

          {/* Ledger Filters */}
          <div className="flex items-center gap-1 bg-stone-100 dark:bg-stone-800 p-1 rounded-xl text-xs font-bold self-start sm:self-auto">
            {['ALL', 'EARNED', 'REDEEMED', 'ADJUSTMENT', 'PERKS'].map((f) => (
              <button
                key={f}
                onClick={() => setTxFilter(f)}
                className={`px-3 py-1 rounded-lg transition-all ${
                  txFilter === f ? 'bg-white dark:bg-stone-900 text-stone-900 dark:text-stone-100 shadow-sm' : 'text-stone-500'
                }`}
              >
                {f}
              </button>
            ))}
          </div>
        </div>

        {filteredTransactions.length > 0 ? (
          <div className="bg-white dark:bg-stone-900 border border-stone-200/80 dark:border-white/[0.07] rounded-2xl overflow-hidden shadow-surface-light dark:shadow-surface-dark">
            <div className="divide-y divide-stone-100 dark:divide-stone-800">
              {filteredTransactions.map((tx) => {
                const isCredit = tx.transactionType === 'EARNED_MONETARY' || (tx.transactionType === 'ADJUSTMENT' && tx.amount > 0);
                const isNonMonetary = tx.transactionType === 'EARNED_NON_MONETARY' || tx.transactionType === 'ENJOYED_NON_MONETARY';

                return (
                  <div key={tx.id} className="p-4 flex items-center justify-between gap-3 text-xs hover:bg-stone-50/50 dark:hover:bg-stone-800/30 transition-colors">
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 font-bold ${
                          isCredit
                            ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600'
                            : isNonMonetary
                            ? 'bg-amber-50 dark:bg-amber-950/60 text-amber-600'
                            : 'bg-rose-50 dark:bg-rose-950/60 text-rose-600'
                        }`}
                      >
                        {isCredit ? <ArrowDownLeft className="w-4 h-4" /> : isNonMonetary ? <Gift className="w-4 h-4" /> : <ArrowUpRight className="w-4 h-4" />}
                      </div>

                      <div className="min-w-0">
                        <p className="font-bold text-stone-900 dark:text-stone-100 truncate">{tx.description}</p>
                        <p className="text-[10px] text-stone-400 mt-0.5 font-medium">
                          {tx.transactionType.replace('_', ' ')} • {new Date(tx.createdAt).toLocaleString()}
                        </p>
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      {isNonMonetary ? (
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/60 px-2.5 py-1 rounded-md text-[11px]">
                            {tx.nonMonetaryRewardEmoji} {tx.nonMonetaryRewardName}
                          </span>
                          {tx.transactionType === 'EARNED_NON_MONETARY' && (
                            <button
                              onClick={() => handleEnjoyNonMonetary(tx.id)}
                              className="px-2.5 py-1 bg-amber-500 hover:bg-amber-600 text-white rounded-md text-[10px] font-bold shadow-sm"
                            >
                              Enjoy Perk
                            </button>
                          )}
                        </div>
                      ) : (
                        <span
                          className={`font-extrabold text-sm ${
                            isCredit ? 'text-emerald-600 dark:text-emerald-400' : 'text-stone-900 dark:text-stone-100'
                          }`}
                        >
                          {isCredit ? '+' : '-'}{curr} {Math.abs(tx.amount).toLocaleString()}
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ) : (
          <p className="text-xs text-stone-400 text-center py-8">No reward transactions match your filter.</p>
        )}
      </div>

      {/* Modals */}
      <RedeemRewardModal
        isOpen={isRedeemOpen}
        onClose={() => setIsRedeemOpen(false)}
        availableBalance={summary?.availableMonetaryBalance || 0}
        currency={curr}
        onRedeemed={fetchWallet}
      />

      <AdjustmentModal
        isOpen={isAdjustmentOpen}
        onClose={() => setIsAdjustmentOpen(false)}
        currency={curr}
        onAdjusted={fetchWallet}
      />

      <RewardTargetModal
        isOpen={isTargetOpen}
        onClose={() => setIsTargetOpen(false)}
        currency={curr}
        onCreated={fetchWallet}
      />
    </div>
  );
};
