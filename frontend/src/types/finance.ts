export type AccountType =
  | 'SAVINGS'
  | 'CURRENT'
  | 'CASH'
  | 'CREDIT_CARD'
  | 'DIGITAL_WALLET'
  | 'LOAN'
  | 'LIABILITY'
  | 'INVESTMENT'
  | 'OTHER_ASSET';

export type AccountStatus = 'ACTIVE' | 'ARCHIVED';

export type BalanceSource = 'MANUAL' | 'IMPORTED' | 'CONNECTED';

export type FinancialTransactionType =
  | 'INCOME'
  | 'EXPENSE'
  | 'TRANSFER'
  | 'INVESTMENT'
  | 'REFUND'
  | 'FEE'
  | 'ADJUSTMENT';

export type PaymentMethod =
  | 'UPI'
  | 'DEBIT_CARD'
  | 'CREDIT_CARD'
  | 'NET_BANKING'
  | 'CASH'
  | 'CHEQUE'
  | 'AUTO_DEBIT';

export type AssetClass =
  | 'STOCKS'
  | 'MUTUAL_FUNDS'
  | 'ETFS'
  | 'BONDS'
  | 'FIXED_DEPOSIT'
  | 'GOLD'
  | 'OTHER';

export interface FinancialAccountDto {
  id: string;
  name: string;
  institution: string;
  accountType: AccountType;
  currency: string;
  openingBalance: number;
  currentBalance: number;
  maskedAccountNumber?: string;
  accountStatus: AccountStatus;
  balanceSource: BalanceSource;
  notes?: string;
  createdAt: string;
  updatedAt: string;
  lastSyncedAt?: string;
}

export interface FinancialTransactionDto {
  id: string;
  transactionDate: string;
  description: string;
  amount: number;
  currency: string;
  transactionType: FinancialTransactionType;
  categoryId?: string;
  categoryName?: string;
  subcategory?: string;
  paymentMethod: PaymentMethod;
  sourceAccountId?: string;
  sourceAccountName?: string;
  destinationAccountId?: string;
  destinationAccountName?: string;
  providerAppName?: string;
  notes?: string;
  tags?: string;
  importSource: string;
  externalReferenceId?: string;
  reconciliationStatus: string;
  createdAt: string;
  updatedAt: string;
}

export interface FinancialBudgetDto {
  id: string;
  name: string;
  categoryId?: string;
  categoryName?: string;
  amountLimit: number;
  actualSpending: number;
  remainingBudget: number;
  percentageConsumed: number;
  periodType: string;
  startDate: string;
  endDate: string;
}

export interface InvestmentHoldingDto {
  id: string;
  accountId: string;
  accountName: string;
  assetName: string;
  tickerSymbol?: string;
  assetClass: AssetClass;
  quantity: number;
  purchaseDate: string;
  averageBuyPrice: number;
  totalInvested: number;
  currentPrice: number;
  currentMarketValue: number;
  unrealizedGainLoss: number;
  gainLossPercentage: number;
  valuationDate: string;
  priceSource: string;
  notes?: string;
}

export interface FinanceDashboardSummaryDto {
  totalAssets: number;
  totalLiabilities: number;
  netWorth: number;
  availableCashBalance: number;
  monthlyIncome: number;
  monthlyExpenses: number;
  monthlySavings: number;
  budgetUtilizationPercentage: number;
  investmentPortfolioValue: number;
  investmentTotalInvested: number;
  investmentUnrealizedGainLoss: number;
  topAccounts: FinancialAccountDto[];
  recentTransactions: FinancialTransactionDto[];
  activeBudgets: FinancialBudgetDto[];
  topHoldings: InvestmentHoldingDto[];
}

export interface FinancialCategory {
  id: string;
  name: string;
  type: FinancialTransactionType;
}
