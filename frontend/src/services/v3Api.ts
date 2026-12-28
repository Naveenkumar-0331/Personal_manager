import { apiRequest } from './api';
import {
  Habit,
  HealthLog,
  EducationSubject,
  EducationCourse,
  StudySession,
  EducationExam,
  Project,
  Review,
  LifeOsV3Dashboard,
} from '../types/v3';

export const v3Api = {
  // Dashboard
  getUnifiedDashboard: () => apiRequest<LifeOsV3Dashboard>('/dashboard/unified'),

  // Habits
  getHabits: () => apiRequest<Habit[]>('/habits'),
  createHabit: (data: Partial<Habit>) =>
    apiRequest<Habit>('/habits', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  toggleHabit: (habitId: string, date: string) =>
    apiRequest<Habit>(`/habits/${habitId}/toggle?date=${date}`, { method: 'POST' }),
  setHabitStatus: (habitId: string, status: 'ACTIVE' | 'PAUSED') =>
    apiRequest<Habit>(`/habits/${habitId}/status?status=${status}`, { method: 'PUT' }),
  deleteHabit: (habitId: string) =>
    apiRequest<void>(`/habits/${habitId}`, {
      method: 'DELETE',
    }),

  // Health & Wellness
  getHealthLogs: () => apiRequest<HealthLog[]>('/health'),
  logHealth: (data: Partial<HealthLog>) =>
    apiRequest<HealthLog>('/health', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  deleteHealthLog: (id: string) => apiRequest<void>(`/health/${id}`, { method: 'DELETE' }),

  // Education & Learning
  getSubjects: () => apiRequest<EducationSubject[]>('/education/subjects'),
  createSubject: (data: Partial<EducationSubject>) =>
    apiRequest<EducationSubject>('/education/subjects', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  getCourses: () => apiRequest<EducationCourse[]>('/education/courses'),
  createCourse: (data: { title: string; provider?: string }) =>
    apiRequest<EducationCourse>('/education/courses', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  updateCourseProgress: (courseId: string, progress: number) =>
    apiRequest<EducationCourse>(`/education/courses/${courseId}/progress?progress=${progress}`, {
      method: 'PUT',
    }),
  deleteCourse: (id: string) => apiRequest<void>(`/education/courses/${id}`, { method: 'DELETE' }),
  getStudySessions: () => apiRequest<StudySession[]>('/education/sessions'),
  logStudySession: (data: Partial<StudySession>) =>
    apiRequest<StudySession>('/education/sessions', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  deleteStudySession: (id: string) => apiRequest<void>(`/education/sessions/${id}`, { method: 'DELETE' }),
  getExams: () => apiRequest<EducationExam[]>('/education/exams'),
  createExam: (data: { title: string; examDate: string }) =>
    apiRequest<EducationExam>('/education/exams', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  toggleExam: (id: string) => apiRequest<EducationExam>(`/education/exams/${id}/complete`, { method: 'PUT' }),
  deleteExam: (id: string) => apiRequest<void>(`/education/exams/${id}`, { method: 'DELETE' }),

  // Projects
  getProjects: () => apiRequest<Project[]>('/projects'),
  createProject: (data: Partial<Project>) =>
    apiRequest<Project>('/projects', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  deleteProject: (id: string) => apiRequest<void>(`/projects/${id}`, { method: 'DELETE' }),

  // Reviews
  getReviews: () => apiRequest<Review[]>('/reviews'),
  createReview: (data: Partial<Review>) =>
    apiRequest<Review>('/reviews', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
};
