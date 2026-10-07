import { apiClient } from './client';
import { BucketListItem } from '../types/models';

export const bucketListApi = {
  getItems: async (): Promise<BucketListItem[]> => {
    const res = await apiClient.get<BucketListItem[]>('/bucket-list');
    return res.data;
  },

  addItem: async (data: Partial<BucketListItem>): Promise<BucketListItem> => {
    const res = await apiClient.post<BucketListItem>('/bucket-list', data);
    return res.data;
  },
};
