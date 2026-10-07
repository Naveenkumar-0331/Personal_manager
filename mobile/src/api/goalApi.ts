import { apiClient } from './client';
import { Goal } from '../types/models';

export const goalApi = {
  getGoals: async (horizon?: string, status?: string): Promise<Goal[]> => {
    const params = new URLSearchParams();
    if (horizon) params.append('horizon', horizon);
    if (status) params.append('status', status);

    const res = await apiClient.get<Goal[]>(`/goals?${params.toString()}`);
    return res.data;
  },

  createGoal: async (goalData: Partial<Goal>): Promise<Goal> => {
    const res = await apiClient.post<Goal>('/goals', goalData);
    return res.data;
  },

  updateGoalProgress: async (goalId: string, currentValue: number): Promise<Goal> => {
    const res = await apiClient.put<Goal>(`/goals/${goalId}/progress?currentValue=${currentValue}`);
    return res.data;
  },

  deleteGoal: async (goalId: string): Promise<void> => {
    await apiClient.delete(`/goals/${goalId}`);
  },
};
