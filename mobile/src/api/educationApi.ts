import { apiClient } from './client';
import { EducationSubject, EducationCourse, StudySession, EducationExam } from '../types/models';

export const educationApi = {
  getSubjects: async (): Promise<EducationSubject[]> => {
    const res = await apiClient.get<EducationSubject[]>('/education/subjects');
    return res.data;
  },

  getCourses: async (): Promise<EducationCourse[]> => {
    const res = await apiClient.get<EducationCourse[]>('/education/courses');
    return res.data;
  },

  getStudySessions: async (): Promise<StudySession[]> => {
    const res = await apiClient.get<StudySession[]>('/education/study-sessions');
    return res.data;
  },

  logStudySession: async (data: Partial<StudySession>): Promise<StudySession> => {
    const res = await apiClient.post<StudySession>('/education/study-sessions', data);
    return res.data;
  },

  getExams: async (): Promise<EducationExam[]> => {
    const res = await apiClient.get<EducationExam[]>('/education/exams');
    return res.data;
  },
};
