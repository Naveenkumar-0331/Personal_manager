import { apiClient } from './client';
import { Habit } from '../types/models';

export const habitApi = {
  getHabits: async (): Promise<Habit[]> => {
    const res = await apiClient.get<Habit[]>('/habits');
    return res.data;
  },

  createHabit: async (habitData: Partial<Habit>): Promise<Habit> => {
    const res = await apiClient.post<Habit>('/habits', habitData);
    return res.data;
  },

  logHabit: async (habitId: string, status: 'COMPLETED' | 'SKIPPED' | 'MISSED' = 'COMPLETED', note?: string): Promise<any> => {
    const res = await apiClient.post(`/habits/${habitId}/log`, { status, note });
    return res.data;
  },

  togglePauseHabit: async (habitId: string): Promise<Habit> => {
    const res = await apiClient.put<Habit>(`/habits/${habitId}/pause`);
    return res.data;
  },

  deleteHabit: async (habitId: string): Promise<void> => {
    await apiClient.delete(`/habits/${habitId}`);
  },
};
