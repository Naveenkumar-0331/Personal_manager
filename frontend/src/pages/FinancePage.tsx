import { todayISO } from '../lib/date';
import React, { useState, useEffect } from 'react';
import {
  Wallet,
  TrendingUp,
  ArrowUpRight,
  ArrowDownRight,
  Plus,
  Building2,
  PieChart,
  Layers,
  Upload,
  CreditCard,
  Briefcase,
  AlertTriangle,
  RefreshCw,
  CheckCircle2,
  ShieldAlert,
} from 'lucide-react';
import { Card } from '../components/common/Card';
import { Badge } from '../components/common/Badge';
import { Modal } from '../components/common/Modal';
import { useToast } from '../context/ToastContext';
import { financeApi } from '../services/financeApi';
import {
  FinanceDashboardSummaryDto,
  AccountType,
  FinancialTransactionType,
  PaymentMethod,
  AssetClass, FinancialCategory, FinancialTransactionDto } from '../types/finance';

export const FinancePage: React.FC = () => {
  const { showToast } = useToast();
  const [activeTab, setActiveTab] = useState<'overview' | 'accounts' | 'transactions' | 'budgets' | 'investments'>('overview');
  const [loading, setLoading] = useState<boolean>(true);
  const [summary, setSummary] = useState<FinanceDashboardSummaryDto | null>(null);

  // Modals state
  const [isAccountModalOpen, setIsAccountModalOpen] = useState(false);
  const [isTxModalOpen, setIsTxModalOpen] = useState(false);
  const [isBudgetModalOpen, setIsBudgetModalOpen] = useState(false);
  const [isHoldingModalOpen, setIsHoldingModalOpen] = useState(false);
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);

  // New Account Form
  const [accForm, setAccForm] = useState({
    name: '',
    institution: '',
    accountType: 'SAVINGS' as AccountType,
    openingBalance: '0',
    accountNumber: '',
  });

  // New Transaction Form
  const [txForm, setTxForm] = useState({
    description: '',
    amount: '',
    transactionType: 'EXPENSE' as FinancialTransactionType,
    paymentMethod: 'UPI' as PaymentMethod,
    sourceAccountId: '',
    destinationAccountId: '',
    providerAppName: 'GPay',
    notes: '',
  });

  // New Budget Form
  const [budgetForm, setBudgetForm] = useState({
    name: '',
    amountLimit: '',
    periodType: 'MONTHLY',
  });

  // New Holding Form
  const [holdingForm, setHoldingForm] = useState({
    accountId: '',
    assetName: '',
    tickerSymbol: '',
    assetClass: 'MUTUAL_FUNDS' as AssetClass,
    quantity: '1',
    averageBuyPrice: '0',
    currentPrice: '0',
  });

  const [categories, setCategories] = useState<FinancialCategory[]>([]);
  const [transactions, setTransactions] = useState<FinancialTransactionDto[]>([]);
  const [txCategoryId, setTxCategoryId] = useState('');
  const [txDate, setTxDate] = useState('');
  const [budgetCategoryId, setBudgetCategoryId] = useState('');

  // Import preview state
  const [parsedPreview, setParsedPreview] = useState<any[]>([]);

  const loadData = async () => {
    setLoading(true);
    try {
      const [data, cats, txs] = await Promise.all([
        financeApi.getDashboardSummary(),
        financeApi.getCategories(),
        financeApi.getTransactions(),
      ]);
      setSummary(data);
      setCategories(cats || []);
      setTransactions(txs || []);
    } catch (err: any) {
      showToast(err.message || 'Failed to load finance data', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleCreateAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await financeApi.createAccount({
        name: accForm.name,
        institution: accForm.institution,
        accountType: accForm.accountType,
        openingBalance: parseFloat(accForm.openingBalance) || 0,
        accountNumber: accForm.accountNumber,
        currency: 'INR',
      });
      showToast('Account added successfully!', 'success');
      setIsAccountModalOpen(false);
      setAccForm({ name: '', institution: '', accountType: 'SAVINGS', openingBalance: '0', accountNumber: '' });
      loadData();
    } catch (err: any) {
      showToast(err.message || 'Failed to create account', 'error');
    }
  };

  const handleCreateTransaction = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await financeApi.createTransaction({
        description: txForm.description,
        amount: parseFloat(txForm.amount) || 0,
        transactionType: txForm.transactionType,
        paymentMethod: txForm.paymentMethod,
        sourceAccountId: txForm.sourceAccountId || undefined,
        destinationAccountId: txForm.destinationAccountId || undefined,
        providerAppName: txForm.providerAppName,
        notes: txForm.notes,
        categoryId: txCategoryId || undefined,
        transactionDate: txDate ? `${txDate}T12:00:00` : undefined,
        currency: 'INR',
      });
      showToast('Transaction recorded successfully!', 'success');
      setIsTxModalOpen(false);
      setTxCategoryId('');
      setTxDate('');
      setTxForm({
        description: '',
        amount: '',
        transactionType: 'EXPENSE',
        paymentMethod: 'UPI',
        sourceAccountId: '',
        destinationAccountId: '',
        providerAppName: 'GPay',
        notes: '',
      });
      loadData();
    } catch (err: any) {
      showToast(err.message || 'Failed to record transaction', 'error');
    }
  };

  const handleCreateBudget = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await financeApi.createBudget({
        name: budgetForm.name,
        amountLimit: parseFloat(budgetForm.amountLimit) || 0,
        periodType: budgetForm.periodType,
        categoryId: budgetCategoryId || undefined,
      });
      showToast('Budget created successfully!', 'success');
      setIsBudgetModalOpen(false);
      setBudgetCategoryId('');
      setBudgetForm({ name: '', amountLimit: '', periodType: 'MONTHLY' });
      loadData();
    } catch (err: any) {
      showToast(err.message || 'Failed to create budget', 'error');
    }
  };

  const handleCreateHolding = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await financeApi.createHolding({
        accountId: holdingForm.accountId,
        assetName: holdingForm.assetName,
        tickerSymbol: holdingForm.tickerSymbol,
        assetClass: holdingForm.assetClass,
        quantity: parseFloat(holdingForm.quantity) || 0,
        averageBuyPrice: parseFloat(holdingForm.averageBuyPrice) || 0,
        currentPrice: parseFloat(holdingForm.currentPrice) || parseFloat(holdingForm.averageBuyPrice) || 0,
      });
      showToast('Investment holding added!', 'success');
      setIsHoldingModalOpen(false);
      setHoldingForm({
        accountId: '',
        assetName: '',
        tickerSymbol: '',
        assetClass: 'MUTUAL_FUNDS',
        quantity: '1',
        averageBuyPrice: '0',
        currentPrice: '0',
      });
      loadData();
    } catch (err: any) {
      showToast(err.message || 'Failed to add holding', 'error');
    }
  };

  const handleCsvUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result as string;
      const lines = text.split('\n').filter((l) => l.trim().length > 0);
      const parsed = lines.slice(1).map((line, idx) => {
        const [date = '', description = '', amountText = '', typeText = ''] = line.split(',').map((v) => v.trim());
        const type = typeText.toUpperCase() || 'EXPENSE';
        const amount = Number(amountText);
        const valid =
          /^\d{4}-\d{2}-\d{2}$/.test(date) &&
          description !== '' &&
          amount > 0 &&
          ['INCOME', 'EXPENSE'].includes(type);
        return { id: idx, date, description, amount, type, valid };
      });
      setParsedPreview(parsed);
    };
    reader.readAsText(file);
  };

  const handleConfirmImport = async () => {
    const rows = parsedPreview.filter((r) => r.valid);
    let saved = 0;
    try {
      for (const row of rows) {
        await financeApi.createTransaction({
          transactionDate: `${row.date}T12:00:00`,
          description: row.description,
          amount: row.amount,
          transactionType: row.type,
          paymentMethod: 'NET_BANKING',
          currency: 'INR',
        });
        saved++;
      }
      showToast(`Imported ${saved} transactions`, 'success');
      setIsImportModalOpen(false);
      setParsedPreview([]);
    } catch (err: any) {
      // drop the rows already saved, so trying again does not add them twice
      setParsedPreview(rows.slice(saved));
      showToast(`Imported ${saved} of ${rows.length}: ${err.message}`, 'error');
    }
    loadData();
  };

  const removeItem = async (label: string, action: () => Promise<unknown>) => {
    if (!window.confirm(`Delete this ${label}?`)) return;
    try {
      await action();
      loadData();
    } catch (err: any) {
      showToast(err.message || `Failed to delete ${label}`, 'error');
    }
  };

  if (loading && !summary) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <RefreshCw className="w-8 h-8 text-teal-600 animate-spin" />
      </div>
    );
  }

  const netWorth = summary?.netWorth || 0;
  const totalAssets = summary?.totalAssets || 0;
  const totalLiabilities = summary?.totalLiabilities || 0;
  const cashBalance = summary?.availableCashBalance || 0;
  const monthlyIncome = summary?.monthlyIncome || 0;
  const monthlyExpenses = summary?.monthlyExpenses || 0;
  const portfolioVal = summary?.investmentPortfolioValue || 0;

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-12">
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 hero toy bg-teal-600 p-6 rounded-2xl text-white">
        <div>
          <div className="flex items-center gap-2 text-sunny font-semibold text-xs uppercase tracking-wider mb-1">
            <ShieldAlert className="w-4 h-4" /> Personal Command Center — Finance V2
          </div>
          <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight">Net Worth Overview</h1>
          <p className="text-stone-400 text-sm mt-1">
            Calculated cleanly: Total Assets (₹{totalAssets.toLocaleString()}) − Total Liabilities (₹{totalLiabilities.toLocaleString()})
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setIsTxModalOpen(true)}
            className="flex items-center gap-2 bg-teal-500 hover:bg-teal-400 text-stone-950 font-bold px-4 py-2.5 rounded-xl transition-all shadow-md active:scale-95 text-sm"
          >
            <Plus className="w-4 h-4" /> Add Transaction
          </button>
          <button
            onClick={() => setIsImportModalOpen(true)}
            className="flex items-center gap-2 bg-stone-800 hover:bg-stone-700 text-stone-200 font-medium px-4 py-2.5 rounded-xl border border-stone-700 transition-all text-sm"
          >
            <Upload className="w-4 h-4" /> Import Statement
          </button>
        </div>
      </div>

      {/* Top Net Worth Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card variant="elevated" className="p-4 border-l-4 border-l-teal-500">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-stone-500 dark:text-stone-400">NET WORTH</span>
            <TrendingUp className="w-4 h-4 text-teal-600 dark:text-teal-400" />
          </div>
          <div className="text-2xl font-bold mt-1 text-stone-900 dark:text-white">
            ₹{netWorth.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
          </div>
          <div className="text-[11px] text-stone-400 mt-1">Verified Real-Time Balance</div>
        </Card>

        <Card variant="elevated" className="p-4 border-l-4 border-l-sky-500">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-stone-500 dark:text-stone-400">AVAILABLE CASH</span>
            <Wallet className="w-4 h-4 text-sky-600 dark:text-sky-400" />
          </div>
          <div className="text-2xl font-bold mt-1 text-stone-900 dark:text-white">
            ₹{cashBalance.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
          </div>
          <div className="text-[11px] text-stone-400 mt-1">Bank + Cash + Wallets</div>
        </Card>

        <Card variant="elevated" className="p-4 border-l-4 border-l-emerald-500">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-stone-500 dark:text-stone-400">MONTHLY INCOME</span>
            <ArrowUpRight className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
          </div>
          <div className="text-2xl font-bold mt-1 text-emerald-600 dark:text-emerald-400">
            +₹{monthlyIncome.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
          </div>
          <div className="text-[11px] text-stone-400 mt-1">This Month Recorded</div>
        </Card>

        <Card variant="elevated" className="p-4 border-l-4 border-l-rose-500">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-stone-500 dark:text-stone-400">MONTHLY EXPENSES</span>
            <ArrowDownRight className="w-4 h-4 text-rose-600 dark:text-rose-400" />
          </div>
          <div className="text-2xl font-bold mt-1 text-rose-600 dark:text-rose-400">
            -₹{monthlyExpenses.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
          </div>
          <div className="text-[11px] text-stone-400 mt-1">Net Savings: ₹{(monthlyIncome - monthlyExpenses).toLocaleString()}</div>
        </Card>
      </div>

      {/* Navigation Sub-Tabs */}
      <div className="flex items-center gap-2 border-b border-stone-200 dark:border-stone-800 pb-2 overflow-x-auto">
        {[
          { id: 'overview', label: 'Overview', icon: Layers },
          { id: 'accounts', label: 'Accounts', icon: Building2 },
          { id: 'transactions', label: 'Transactions & UPI', icon: CreditCard },
          { id: 'budgets', label: 'Budgets & Goals', icon: PieChart },
          { id: 'investments', label: 'Investments & SIPs', icon: Briefcase },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-all whitespace-nowrap ${
              activeTab === tab.id
                ? 'bg-stone-900 text-white dark:bg-stone-100 dark:text-stone-900 shadow-sm'
                : 'text-stone-600 dark:text-stone-400 hover:bg-stone-100 dark:hover:bg-stone-800'
            }`}
          >
            <tab.icon className="w-4 h-4" />
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab 1: Overview */}
      {activeTab === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            {/* Top Accounts Section */}
            <Card variant="default" className="p-5">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-bold text-base text-stone-900 dark:text-white flex items-center gap-2">
                  <Building2 className="w-4 h-4 text-teal-600" /> Linked Financial Accounts
                </h3>
                <button
                  onClick={() => setIsAccountModalOpen(true)}
                  className="text-xs text-teal-600 dark:text-teal-400 font-bold hover:underline flex items-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5" /> Add Account
                </button>
              </div>

              {summary?.topAccounts && summary.topAccounts.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {summary.topAccounts.map((acc) => (
                    <div
                      key={acc.id}
                      className="p-3.5 rounded-xl border border-stone-200/80 dark:border-stone-800 bg-stone-50/50 dark:bg-stone-900/50 hover:border-teal-500/50 transition-all"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-stone-500 uppercase">{acc.institution}</span>
                        <Badge label={acc.accountType} size="sm" />
                      </div>
                      <div className="font-semibold text-stone-900 dark:text-white text-sm mt-1">{acc.name}</div>
                      <div className="text-lg font-bold text-stone-900 dark:text-white mt-1">
                        ₹{acc.currentBalance.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                      </div>
                      <div className="flex items-center justify-between text-[11px] text-stone-400 mt-2">
                        <span>{acc.maskedAccountNumber || 'Manual Entry'}</span>
                        <span className="text-teal-600 dark:text-teal-400 font-medium">{acc.balanceSource}</span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-6 text-stone-400 text-sm">No accounts added yet. Click Add Account to start.</div>
              )}
            </Card>

            {/* Recent Transactions */}
            <Card variant="default" className="p-5">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-bold text-base text-stone-900 dark:text-white flex items-center gap-2">
                  <CreditCard className="w-4 h-4 text-teal-600" /> Recent Transactions
                </h3>
                <button
                  onClick={() => setActiveTab('transactions')}
                  className="text-xs text-teal-600 dark:text-teal-400 font-bold hover:underline"
                >
                  View All
                </button>
              </div>

              {summary?.recentTransactions && summary.recentTransactions.length > 0 ? (
                <div className="divide-y divide-stone-100 dark:divide-stone-800">
                  {summary.recentTransactions.map((tx) => (
                    <div key={tx.id} className="py-3 flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div
                          className={`w-9 h-9 rounded-xl flex items-center justify-center font-bold text-xs ${
                            tx.transactionType === 'INCOME'
                              ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600'
                              : tx.transactionType === 'TRANSFER'
                              ? 'bg-sky-100 dark:bg-sky-950/60 text-sky-600'
                              : 'bg-rose-100 dark:bg-rose-950/60 text-rose-600'
                          }`}
                        >
                          {tx.transactionType === 'INCOME' ? 'IN' : tx.transactionType === 'TRANSFER' ? 'TR' : 'OUT'}
                        </div>
                        <div>
                          <div className="font-semibold text-sm text-stone-900 dark:text-white">{tx.description}</div>
                          <div className="text-[11px] text-stone-400">
                            {tx.paymentMethod} • {tx.providerAppName || 'Direct'} • {new Date(tx.transactionDate).toLocaleDateString()}
                          </div>
                        </div>
                      </div>

                      <div
                        className={`font-bold text-sm ${
                          tx.transactionType === 'INCOME'
                            ? 'text-emerald-600'
                            : tx.transactionType === 'TRANSFER'
                            ? 'text-sky-600'
                            : 'text-stone-900 dark:text-white'
                        }`}
                      >
                        {tx.transactionType === 'INCOME' ? '+' : tx.transactionType === 'TRANSFER' ? '' : '-'}₹
                        {tx.amount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-6 text-stone-400 text-sm">No recent transactions recorded.</div>
              )}
            </Card>
          </div>

          {/* Right Column: Investments & Budget summary */}
          <div className="space-y-6">
            {/* Investment Summary */}
            <Card variant="elevated" className="p-5 border-l-4 border-l-indigo-500">
              <h3 className="font-bold text-base text-stone-900 dark:text-white flex items-center gap-2 mb-3">
                <Briefcase className="w-4 h-4 text-indigo-600" /> Portfolio Snapshot
              </h3>
              <div className="text-2xl font-extrabold text-stone-900 dark:text-white">
                ₹{portfolioVal.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
              </div>
              <div className="text-xs text-stone-400 mt-1">
                Total Invested: ₹{(summary?.investmentTotalInvested || 0).toLocaleString()}
              </div>

              <div className="mt-4 pt-3 border-t border-stone-200 dark:border-stone-800 flex items-center justify-between text-xs">
                <span className="text-stone-500">Unrealized P&L</span>
                <span
                  className={`font-bold ${
                    (summary?.investmentUnrealizedGainLoss || 0) >= 0 ? 'text-emerald-600' : 'text-rose-600'
                  }`}
                >
                  {(summary?.investmentUnrealizedGainLoss || 0) >= 0 ? '+' : ''}₹
                  {(summary?.investmentUnrealizedGainLoss || 0).toLocaleString()}
                </span>
              </div>

              <button
                onClick={() => setIsHoldingModalOpen(true)}
                className="w-full mt-4 bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-2 rounded-xl text-xs transition-all"
              >
                + Add Investment Holding
              </button>
            </Card>

            {/* Monthly Budget Progress */}
            <Card variant="default" className="p-5">
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-bold text-sm text-stone-900 dark:text-white flex items-center gap-2">
                  <PieChart className="w-4 h-4 text-teal-600" /> Budget Utilization
                </h3>
                <span className="text-xs font-bold text-teal-600">{summary?.budgetUtilizationPercentage || 0}%</span>
              </div>

              <div className="w-full bg-stone-200 dark:bg-stone-800 rounded-full h-2.5 overflow-hidden">
                <div
                  className="bg-teal-600 h-2.5 rounded-full transition-all duration-500"
                  style={{ width: `${Math.min(summary?.budgetUtilizationPercentage || 0, 100)}%` }}
                ></div>
              </div>

              <button
                onClick={() => setIsBudgetModalOpen(true)}
                className="w-full mt-4 bg-stone-100 dark:bg-stone-800 hover:bg-stone-200 dark:hover:bg-stone-700 text-stone-800 dark:text-stone-200 font-semibold py-2 rounded-xl text-xs transition-all"
              >
                + Set Monthly Budget
              </button>
            </Card>
          </div>
        </div>
      )}

      {/* Tab 2: Accounts */}
      {activeTab === 'accounts' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-stone-900 dark:text-white">All Financial Accounts</h2>
            <button
              onClick={() => setIsAccountModalOpen(true)}
              className="bg-teal-600 hover:bg-teal-500 text-white font-bold px-4 py-2 rounded-xl text-xs flex items-center gap-2 shadow-sm"
            >
              <Plus className="w-4 h-4" /> Add Account
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {summary?.topAccounts && summary.topAccounts.map((acc) => (
              <Card key={acc.id} variant="elevated" className="p-4 space-y-3 border border-stone-200 dark:border-stone-800">
                <div className="flex items-center justify-between">
                  <Badge label={acc.accountType} size="sm" />
                  <span className="text-[11px] text-stone-400 font-semibold">{acc.institution}</span>
                </div>
                <div>
                  <h4 className="font-bold text-base text-stone-900 dark:text-white">{acc.name}</h4>
                  <div className="text-xl font-extrabold text-teal-600 dark:text-teal-400 mt-1">
                    ₹{acc.currentBalance.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                  </div>
                </div>
                <div className="text-xs text-stone-400 flex items-center justify-between pt-2 border-t border-stone-100 dark:border-stone-800">
                  <span>Source: {acc.balanceSource}</span>
                  <span className="text-stone-500 font-mono">{acc.maskedAccountNumber || 'N/A'}</span>
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* Tab 3: Transactions & UPI */}
      {activeTab === 'transactions' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-stone-900 dark:text-white">Transaction Management</h2>
            <button
              onClick={() => setIsTxModalOpen(true)}
              className="bg-teal-600 hover:bg-teal-500 text-white font-bold px-4 py-2 rounded-xl text-xs flex items-center gap-2 shadow-sm"
            >
              <Plus className="w-4 h-4" /> Add Transaction
            </button>
          </div>

          <Card variant="default" className="p-4 overflow-x-auto">
            <table className="w-full text-left text-sm border-collapse">
              <thead>
                <tr className="border-b border-stone-200 dark:border-stone-800 text-stone-400 text-xs uppercase">
                  <th className="py-2.5 px-3">Date</th>
                  <th className="py-2.5 px-3">Description</th>
                  <th className="py-2.5 px-3">Type</th>
                  <th className="py-2.5 px-3">Method</th>
                  <th className="py-2.5 px-3">Provider</th>
                  <th className="py-2.5 px-3 text-right">Amount</th>
                  <th className="py-2.5 px-3"><span className="sr-only">Actions</span></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100 dark:divide-stone-800">
                {transactions.map((tx) => (
                  <tr key={tx.id} className="hover:bg-stone-50/50 dark:hover:bg-stone-900/50 transition-colors">
                    <td className="py-3 px-3 text-xs text-stone-400">{new Date(tx.transactionDate).toLocaleDateString()}</td>
                    <td className="py-3 px-3 font-semibold text-stone-900 dark:text-white">{tx.description}</td>
                    <td className="py-3 px-3">
                      <Badge label={tx.transactionType} size="sm" />
                    </td>
                    <td className="py-3 px-3 text-xs text-stone-500">{tx.paymentMethod}</td>
                    <td className="py-3 px-3 text-xs text-stone-500">{tx.providerAppName || 'Direct'}</td>
                    <td className={`py-3 px-3 text-right font-bold ${tx.transactionType === 'INCOME' ? 'text-emerald-600' : 'text-stone-900 dark:text-white'}`}>
                      {tx.transactionType === 'INCOME' ? '+' : '-'}₹{tx.amount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                    </td>
                    <td className="py-3 px-3 text-right">
                      <button onClick={() => removeItem('transaction', () => financeApi.deleteTransaction(tx.id))} className="text-xs font-bold text-rose-600">Delete</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>
        </div>
      )}

      {/* Tab 4: Budgets */}
      {activeTab === 'budgets' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-stone-900 dark:text-white">Monthly Budgets & Limits</h2>
            <button
              onClick={() => setIsBudgetModalOpen(true)}
              className="bg-teal-600 hover:bg-teal-500 text-white font-bold px-4 py-2 rounded-xl text-xs flex items-center gap-2 shadow-sm"
            >
              <Plus className="w-4 h-4" /> Create Budget
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {summary?.activeBudgets && summary.activeBudgets.map((b) => (
              <Card key={b.id} variant="elevated" className="p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="font-bold text-base text-stone-900 dark:text-white">{b.name}</h4>
                  <Badge label={b.periodType} size="sm" />
                </div>
                <div className="flex items-center justify-between text-xs text-stone-500">
                  <span>Spent: ₹{b.actualSpending.toLocaleString()}</span>
                  <span>Limit: ₹{b.amountLimit.toLocaleString()}</span>
                </div>
                <div className="w-full bg-stone-200 dark:bg-stone-800 rounded-full h-2">
                  <div
                    className={`h-2 rounded-full ${b.percentageConsumed > 90 ? 'bg-rose-500' : 'bg-teal-500'}`}
                    style={{ width: `${Math.min(b.percentageConsumed, 100)}%` }}
                  ></div>
                </div>
                <div className="text-xs font-bold text-right text-stone-400">
                  {b.percentageConsumed}% consumed · {b.categoryName}
                  <button onClick={() => removeItem('budget', () => financeApi.deleteBudget(b.id))} className="ml-3 text-rose-600">Delete</button>
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* Tab 5: Investments */}
      {activeTab === 'investments' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-stone-900 dark:text-white">Investment Portfolio Holdings</h2>
            <button
              onClick={() => setIsHoldingModalOpen(true)}
              className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold px-4 py-2 rounded-xl text-xs flex items-center gap-2 shadow-sm"
            >
              <Plus className="w-4 h-4" /> Add Holding
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {summary?.topHoldings && summary.topHoldings.map((h) => (
              <Card key={h.id} variant="elevated" className="p-5 space-y-2 border-l-4 border-l-indigo-500">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-indigo-600 uppercase">{h.assetClass}</span>
                  <span className="text-xs text-stone-400">{h.tickerSymbol || 'N/A'}</span>
                </div>
                <h4 className="font-bold text-base text-stone-900 dark:text-white">{h.assetName}</h4>
                <div className="flex items-center justify-between pt-2 text-sm">
                  <span className="text-stone-500 text-xs">Market Value:</span>
                  <span className="font-bold text-stone-900 dark:text-white">₹{h.currentMarketValue.toLocaleString()}</span>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-stone-500">Unrealized Gain:</span>
                  <span className={`font-bold ${h.unrealizedGainLoss >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
                    {h.unrealizedGainLoss >= 0 ? '+' : ''}₹{h.unrealizedGainLoss.toLocaleString()} ({h.gainLossPercentage}%)
                  </span>
                </div>
                <button onClick={() => removeItem('holding', () => financeApi.deleteHolding(h.id))} className="text-xs font-bold text-rose-600">Delete</button>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* Account Modal */}
      <Modal isOpen={isAccountModalOpen} onClose={() => setIsAccountModalOpen(false)} title="Add Financial Account">
        <form onSubmit={handleCreateAccount} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-stone-500 uppercase mb-1">Account Name</label>
            <input
              type="text"
              required
              placeholder="e.g. HDFC Salary Account"
              value={accForm.name}
              onChange={(e) => setAccForm({ ...accForm, name: e.target.value })}
              className="w-full p-2.5 rounded-xl border border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-900 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-stone-500 uppercase mb-1">Institution / Bank</label>
            <input
              type="text"
              required
              placeholder="e.g. HDFC Bank, SBI, Paytm, Cash"
              value={accForm.institution}
              onChange={(e) => setAccForm({ ...accForm, institution: e.target.value })}
              className="w-full p-2.5 rounded-xl border border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-900 text-sm"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-stone-500 uppercase mb-1">Type</label>
              <select
                value={accForm.accountType}
                onChange={(e) => setAccForm({ ...accForm, accountType: e.target.value as any })}
                className="w-full p-2.5 rounded-xl border border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-900 text-sm"
              >
                <option value="SAVINGS">Savings Bank</option>
                <option value="CURRENT">Current Bank</option>
                <option value="CASH">Cash</option>
                <option value="CREDIT_CARD">Credit Card</option>
                <option value="DIGITAL_WALLET">Digital Wallet</option>
                <option value="INVESTMENT">Investment Account</option>
                <option value="LOAN">Loan / Liability</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-stone-500 uppercase mb-1">Opening Balance (₹)</label>
              <input
                type="number"
                step="0.01"
                required
                value={accForm.openingBalance}
                onChange={(e) => setAccForm({ ...accForm, openingBalance: e.target.value })}
                className="w-full p-2.5 rounded-xl border border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-900 text-sm"
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full py-3 bg-teal-600 hover:bg-teal-500 text-white font-bold rounded-xl text-sm transition-all shadow-md mt-4"
          >
            Save Account
          </button>
        </form>
      </Modal>

      {/* Transaction Modal */}
      <Modal isOpen={isTxModalOpen} onClose={() => setIsTxModalOpen(false)} title="Record Transaction">
        <form onSubmit={handleCreateTransaction} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-stone-500 uppercase mb-1">Description</label>
            <input
              type="text"
              required
              placeholder="e.g. Swiggy Order, Amazon Shopping"
              value={txForm.description}
              onChange={(e) => setTxForm({ ...txForm, description: e.target.value })}
              className="w-full p-2.5 rounded-xl border border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-900 text-sm"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-stone-500 uppercase mb-1">Amount (₹)</label>
              <input
                type="number"
                step="0.01"
                required
                placeholder="0.00"
                value={txForm.amount}
                onChange={(e) => setTxForm({ ...txForm, amount: e.target.value })}
                className="w-full p-2.5 rounded-xl border border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-900 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-stone-500 uppercase mb-1">Type</label>
              <select
                value={txForm.transactionType}
                onChange={(e) => setTxForm({ ...txForm, transactionType: e.target.value as any })}
                className="w-full p-2.5 rounded-xl border border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-900 text-sm"
              >
                <option value="EXPENSE">Expense</option>
                <option value="INCOME">Income</option>
                <option value="TRANSFER">Transfer</option>
                <option value="INVESTMENT">Investment</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-stone-500 uppercase mb-1">Payment Method</label>
              <select
                value={txForm.paymentMethod}
                onChange={(e) => setTxForm({ ...txForm, paymentMethod: e.target.value as any })}
                className="w-full p-2.5 rounded-xl border border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-900 text-sm"
              >
                <option value="UPI">UPI / GPay / PhonePe</option>
                <option value="DEBIT_CARD">Debit Card</option>
                <option value="CREDIT_CARD">Credit Card</option>
                <option value="NET_BANKING">Net Banking</option>
                <option value="CASH">Cash</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-stone-500 uppercase mb-1">Source Account</label>
              <select
                value={txForm.sourceAccountId}
                onChange={(e) => setTxForm({ ...txForm, sourceAccountId: e.target.value })}
                className="w-full p-2.5 rounded-xl border border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-900 text-sm"
              >
                <option value="">Select Account</option>
                {summary?.topAccounts.map((acc) => (
                  <option key={acc.id} value={acc.id}>
                    {acc.name} (₹{acc.currentBalance})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-stone-500 uppercase mb-1">Category</label>
            <select
              value={txCategoryId}
              onChange={(e) => setTxCategoryId(e.target.value)}
              className="w-full p-2.5 rounded-xl border border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-900 text-sm"
            >
              <option value="">No category</option>
              {categories.filter((c) => c.type === (txForm.transactionType === 'INCOME' ? 'INCOME' : 'EXPENSE')).map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-stone-500 uppercase mb-1">Date (blank = now)</label>
            <input
              type="date"
              value={txDate}
              onChange={(e) => setTxDate(e.target.value)}
              className="w-full p-2.5 rounded-xl border border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-900 text-sm"
            />
          </div>

          <button
            type="submit"
            className="w-full py-3 bg-teal-600 hover:bg-teal-500 text-white font-bold rounded-xl text-sm transition-all shadow-md mt-4"
          >
            Record Transaction
          </button>
        </form>
      </Modal>

      {/* Budget Modal */}
      <Modal isOpen={isBudgetModalOpen} onClose={() => setIsBudgetModalOpen(false)} title="Create Budget Limit">
        <form onSubmit={handleCreateBudget} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-stone-500 uppercase mb-1">Category</label>
            <select
              value={budgetCategoryId}
              onChange={(e) => setBudgetCategoryId(e.target.value)}
              className="w-full p-2.5 rounded-xl border border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-900 text-sm"
            >
              <option value="">All spending</option>
              {categories.filter((c) => c.type === 'EXPENSE').map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-stone-500 uppercase mb-1">Budget Name</label>
            <input
              type="text"
              required
              placeholder="e.g. Monthly Food & Dining"
              value={budgetForm.name}
              onChange={(e) => setBudgetForm({ ...budgetForm, name: e.target.value })}
              className="w-full p-2.5 rounded-xl border border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-900 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-stone-500 uppercase mb-1">Monthly Limit (₹)</label>
            <input
              type="number"
              step="0.01"
              required
              placeholder="15000"
              value={budgetForm.amountLimit}
              onChange={(e) => setBudgetForm({ ...budgetForm, amountLimit: e.target.value })}
              className="w-full p-2.5 rounded-xl border border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-900 text-sm"
            />
          </div>

          <button
            type="submit"
            className="w-full py-3 bg-teal-600 hover:bg-teal-500 text-white font-bold rounded-xl text-sm transition-all shadow-md mt-4"
          >
            Create Budget
          </button>
        </form>
      </Modal>

      {/* Holding Modal */}
      <Modal isOpen={isHoldingModalOpen} onClose={() => setIsHoldingModalOpen(false)} title="Add Investment Holding">
        <form onSubmit={handleCreateHolding} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-stone-500 uppercase mb-1">Holding Account</label>
            <select
              required
              value={holdingForm.accountId}
              onChange={(e) => setHoldingForm({ ...holdingForm, accountId: e.target.value })}
              className="w-full p-2.5 rounded-xl border border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-900 text-sm"
            >
              <option value="">Select Account</option>
              {summary?.topAccounts.map((acc) => (
                <option key={acc.id} value={acc.id}>{acc.name}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-stone-500 uppercase mb-1">Asset Name</label>
            <input
              type="text"
              required
              placeholder="e.g. Parag Parikh Flexi Cap Fund"
              value={holdingForm.assetName}
              onChange={(e) => setHoldingForm({ ...holdingForm, assetName: e.target.value })}
              className="w-full p-2.5 rounded-xl border border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-900 text-sm"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-stone-500 uppercase mb-1">Asset Class</label>
              <select
                value={holdingForm.assetClass}
                onChange={(e) => setHoldingForm({ ...holdingForm, assetClass: e.target.value as any })}
                className="w-full p-2.5 rounded-xl border border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-900 text-sm"
              >
                <option value="MUTUAL_FUNDS">Mutual Fund</option>
                <option value="STOCKS">Listed Stock</option>
                <option value="ETFS">ETF</option>
                <option value="GOLD">Gold / SGB</option>
                <option value="BONDS">Bond</option>
                <option value="FIXED_DEPOSIT">Fixed Deposit</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-stone-500 uppercase mb-1">Ticker / Symbol</label>
              <input
                type="text"
                placeholder="e.g. INFOSYS, NIFTYBEES"
                value={holdingForm.tickerSymbol}
                onChange={(e) => setHoldingForm({ ...holdingForm, tickerSymbol: e.target.value })}
                className="w-full p-2.5 rounded-xl border border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-900 text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-stone-500 uppercase mb-1">Avg Buy Price (₹)</label>
              <input
                type="number"
                step="0.01"
                required
                value={holdingForm.averageBuyPrice}
                onChange={(e) => setHoldingForm({ ...holdingForm, averageBuyPrice: e.target.value })}
                className="w-full p-2.5 rounded-xl border border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-900 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-stone-500 uppercase mb-1">Quantity / Units</label>
              <input
                type="number"
                step="0.0001"
                required
                value={holdingForm.quantity}
                onChange={(e) => setHoldingForm({ ...holdingForm, quantity: e.target.value })}
                className="w-full p-2.5 rounded-xl border border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-900 text-sm"
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl text-sm transition-all shadow-md mt-4"
          >
            Save Holding
          </button>
        </form>
      </Modal>

      {/* Statement Import Modal */}
      <Modal isOpen={isImportModalOpen} onClose={() => setIsImportModalOpen(false)} title="GPay / Statement Import Center">
        <div className="space-y-4">
          <p className="text-xs text-stone-500">
            Upload your exported Bank or GPay statement (CSV). Columns: date (YYYY-MM-DD), description, amount, type (EXPENSE or INCOME), with a header row. Importing the same file twice adds it twice.
          </p>

          <input
            type="file"
            accept=".csv"
            onChange={handleCsvUpload}
            className="block w-full text-xs text-stone-500 file:mr-4 file:py-2.5 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-bold file:bg-teal-50 file:text-teal-700 dark:file:bg-teal-950 dark:file:text-teal-300 hover:file:bg-teal-100"
          />

          {parsedPreview.length > 0 && (
            <div className="space-y-3 pt-2">
              <div className="flex items-center justify-between text-xs font-bold">
                <span>Detected Entries: {parsedPreview.length}</span>
                <span className="text-amber-600">Skipped as unreadable: {parsedPreview.filter((r) => !r.valid).length}</span>
              </div>

              <div className="max-h-48 overflow-y-auto border border-stone-200 dark:border-stone-800 rounded-xl p-2 space-y-2 text-xs">
                {parsedPreview.map((item) => (
                  <div key={item.id} className="flex items-center justify-between p-2 rounded-lg bg-stone-50 dark:bg-stone-900">
                    <div>
                      <div className="font-semibold">{item.description}</div>
                      <div className="text-[10px] text-stone-400">{item.date} • {item.type}</div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold">₹{item.amount}</span>
                      {item.valid ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                      ) : (
                        <AlertTriangle className="w-4 h-4 text-amber-600" />
                      )}
                    </div>
                  </div>
                ))}
              </div>

              <button
                onClick={handleConfirmImport}
                className="w-full py-3 bg-teal-600 hover:bg-teal-500 text-white font-bold rounded-xl text-sm transition-all shadow-md"
              >
                Import valid records
              </button>
            </div>
          )}
        </div>
      </Modal>
    </div>
  );
};

export default FinancePage;
