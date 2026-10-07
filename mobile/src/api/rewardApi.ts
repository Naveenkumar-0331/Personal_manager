import { apiClient } from './client';
import { RewardWalletSummary } from '../types/models';

export const rewardApi = {
  getSummary: async (): Promise<RewardWalletSummary> => {
    const res = await apiClient.get<RewardWalletSummary>('/rewards/wallet');
    return res.data;
  },
};
