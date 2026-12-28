import { apiRequest } from './api';
import {
  FinanceDashboardSummaryDto,
  FinancialAccountDto,
  FinancialTransactionDto,
  FinancialBudgetDto,
  InvestmentHoldingDto,
  FinancialCategory,
} from '../types/finance';

export const financeApi = {
  getDashboardSummary: (startDate?: string, endDate?: string) => {
    let query = '';
    if (startDate && endDate) {
      query = `?startDate=${startDate}&endDate=${endDate}`;
    }
    return apiRequest<FinanceDashboardSummaryDto>(`/finance/dashboard${query}`);
  },

  getCategories: () => apiRequest<FinancialCategory[]>('/finance/categories'),

  deleteTransaction: (id: string) => apiRequest<void>(`/finance/transactions/${id}`, { method: 'DELETE' }),
  deleteBudget: (id: string) => apiRequest<void>(`/finance/budgets/${id}`, { method: 'DELETE' }),
  deleteHolding: (id: string) => apiRequest<void>(`/finance/investments/${id}`, { method: 'DELETE' }),

  getAccounts: () => apiRequest<FinancialAccountDto[]>('/finance/accounts'),

  createAccount: (data: Partial<FinancialAccountDto> & { accountNumber?: string }) =>
    apiRequest<FinancialAccountDto>('/finance/accounts', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  archiveAccount: (id: string) =>
    apiRequest<FinancialAccountDto>(`/finance/accounts/${id}/archive`, {
      method: 'PUT',
    }),

  getTransactions: () => apiRequest<FinancialTransactionDto[]>('/finance/transactions'),

  createTransaction: (data: Partial<FinancialTransactionDto>) =>
    apiRequest<FinancialTransactionDto>('/finance/transactions', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  getBudgets: () => apiRequest<FinancialBudgetDto[]>('/finance/budgets'),

  createBudget: (data: Partial<FinancialBudgetDto>) =>
    apiRequest<FinancialBudgetDto>('/finance/budgets', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  getHoldings: () => apiRequest<InvestmentHoldingDto[]>('/finance/investments'),

  createHolding: (data: Partial<InvestmentHoldingDto>) =>
    apiRequest<InvestmentHoldingDto>('/finance/investments', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
};
