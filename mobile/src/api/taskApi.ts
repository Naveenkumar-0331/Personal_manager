import { apiClient } from './client';
import { Task } from '../types/models';

export const taskApi = {
  getTasks: async (filter?: string, category?: string, priority?: string, search?: string): Promise<Task[]> => {
    const params = new URLSearchParams();
    if (filter) params.append('filter', filter);
    if (category) params.append('category', category);
    if (priority) params.append('priority', priority);
    if (search) params.append('search', search);

    const res = await apiClient.get<Task[]>(`/tasks?${params.toString()}`);
    return res.data;
  },

  createTask: async (taskData: Partial<Task>): Promise<Task> => {
    const res = await apiClient.post<Task>('/tasks', taskData);
    return res.data;
  },

  updateTaskStatus: async (taskId: string, status: string): Promise<Task> => {
    const res = await apiClient.put<Task>(`/tasks/${taskId}/status?status=${status}`);
    return res.data;
  },

  deleteTask: async (taskId: string): Promise<void> => {
    await apiClient.delete(`/tasks/${taskId}`);
  },
};
