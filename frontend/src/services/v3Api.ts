import { apiRequest } from './api';
import {
  Habit,
  HabitLog,
  HealthLog,
  WellnessGoal,
  EducationSubject,
  EducationCourse,
  StudySession,
  EducationExam,
  Project,
  Review,
  NotificationItem,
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
  logHabit: (habitId: string, status: 'COMPLETED' | 'SKIPPED' | 'MISSED' = 'COMPLETED', note?: string) =>
    apiRequest<HabitLog>(`/habits/${habitId}/log`, {
      method: 'POST',
      body: JSON.stringify({ status, note }),
    }),
  togglePauseHabit: (habitId: string) =>
    apiRequest<Habit>(`/habits/${habitId}/pause`, {
      method: 'PUT',
    }),
  deleteHabit: (habitId: string) =>
    apiRequest<void>(`/habits/${habitId}`, {
      method: 'DELETE',
    }),

  // Health & Wellness
  getHealthLogs: (logDate?: string) =>
    apiRequest<HealthLog[]>(`/health/logs${logDate ? `?logDate=${logDate}` : ''}`),
  logHealth: (data: Partial<HealthLog>) =>
    apiRequest<HealthLog>('/health/logs', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  getWellnessGoals: () => apiRequest<WellnessGoal[]>('/health/goals'),
  createWellnessGoal: (data: Partial<WellnessGoal>) =>
    apiRequest<WellnessGoal>('/health/goals', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  // Education & Learning
  getSubjects: () => apiRequest<EducationSubject[]>('/education/subjects'),
  createSubject: (data: Partial<EducationSubject>) =>
    apiRequest<EducationSubject>('/education/subjects', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  getCourses: () => apiRequest<EducationCourse[]>('/education/courses'),
  createCourse: (data: Partial<EducationCourse>) =>
    apiRequest<EducationCourse>('/education/courses', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  updateCourseProgress: (courseId: string, completedModules: number) =>
    apiRequest<EducationCourse>(`/education/courses/${courseId}/progress?completedModules=${completedModules}`, {
      method: 'PUT',
    }),
  getStudySessions: () => apiRequest<StudySession[]>('/education/study-sessions'),
  logStudySession: (data: Partial<StudySession>) =>
    apiRequest<StudySession>('/education/study-sessions', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  getExams: () => apiRequest<EducationExam[]>('/education/exams'),
  createExam: (data: Partial<EducationExam>) =>
    apiRequest<EducationExam>('/education/exams', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  // Projects
  getProjects: () => apiRequest<Project[]>('/projects'),
  createProject: (data: Partial<Project>) =>
    apiRequest<Project>('/projects', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  getProjectById: (id: string) => apiRequest<Project>(`/projects/${id}`),

  // Reviews
  getReviews: () => apiRequest<Review[]>('/reviews'),
  createReview: (data: Partial<Review>) =>
    apiRequest<Review>('/reviews', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  // Notifications
  getNotifications: () => apiRequest<NotificationItem[]>('/notifications'),
  markNotificationRead: (id: string) =>
    apiRequest<void>(`/notifications/${id}/read`, {
      method: 'PUT',
    }),
};
