import { apiClient } from './client';
import { LifeOsV3Dashboard } from '../types/models';

export const dashboardApi = {
  getUnifiedDashboard: async (): Promise<LifeOsV3Dashboard> => {
    const res = await apiClient.get<LifeOsV3Dashboard>('/dashboard/unified');
    return res.data;
  },
};
