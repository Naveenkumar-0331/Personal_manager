import { apiClient } from './client';
import { Review } from '../types/models';

export const reviewApi = {
  getReviews: async (): Promise<Review[]> => {
    const res = await apiClient.get<Review[]>('/reviews');
    return res.data;
  },

  createReview: async (data: Partial<Review>): Promise<Review> => {
    const res = await apiClient.post<Review>('/reviews', data);
    return res.data;
  },
};
