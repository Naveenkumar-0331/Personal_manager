import { apiClient } from './client';
import { FinancialAccount, FinancialTransaction, Budget, Investment } from '../types/models';

export const financeApi = {
  getAccounts: async (): Promise<FinancialAccount[]> => {
    const res = await apiClient.get<FinancialAccount[]>('/finance/accounts');
    return res.data;
  },

  createAccount: async (data: Partial<FinancialAccount>): Promise<FinancialAccount> => {
    const res = await apiClient.post<FinancialAccount>('/finance/accounts', data);
    return res.data;
  },

  getTransactions: async (): Promise<FinancialTransaction[]> => {
    const res = await apiClient.get<FinancialTransaction[]>('/finance/transactions');
    return res.data;
  },

  createTransaction: async (data: Partial<FinancialTransaction>): Promise<FinancialTransaction> => {
    const res = await apiClient.post<FinancialTransaction>('/finance/transactions', data);
    return res.data;
  },

  getBudgets: async (): Promise<Budget[]> => {
    const res = await apiClient.get<Budget[]>('/finance/budgets');
    return res.data;
  },

  createBudget: async (data: Partial<Budget>): Promise<Budget> => {
    const res = await apiClient.post<Budget>('/finance/budgets', data);
    return res.data;
  },

  getInvestments: async (): Promise<Investment[]> => {
    const res = await apiClient.get<Investment[]>('/finance/investments');
    return res.data;
  },

  createInvestment: async (data: Partial<Investment>): Promise<Investment> => {
    const res = await apiClient.post<Investment>('/finance/investments', data);
    return res.data;
  },
};
