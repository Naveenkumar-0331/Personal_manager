import { apiClient } from './client';
import { HealthLog } from '../types/models';

export const healthApi = {
  getLogs: async (): Promise<HealthLog[]> => {
    const res = await apiClient.get<HealthLog[]>('/health/logs');
    return res.data;
  },

  logHealth: async (data: Partial<HealthLog>): Promise<HealthLog> => {
    const res = await apiClient.post<HealthLog>('/health/logs', data);
    return res.data;
  },
};
