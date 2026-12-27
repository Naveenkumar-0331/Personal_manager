import { apiClient } from './client';
import { Project } from '../types/models';

export const projectApi = {
  getProjects: async (): Promise<Project[]> => {
    const res = await apiClient.get<Project[]>('/projects');
    return res.data;
  },

  createProject: async (data: Partial<Project>): Promise<Project> => {
    const res = await apiClient.post<Project>('/projects', data);
    return res.data;
  },
};
