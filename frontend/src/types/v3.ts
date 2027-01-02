import { Task, Goal, Category, Priority } from './index';

export interface Habit {
  id: string;
  userId: string;
  name: string;
  description?: string;
  frequency: 'DAILY' | 'WEEKLY' | 'CUSTOM';
  targetDaysOfWeek?: string;
  color?: string;
  icon?: string;
  status: 'ACTIVE' | 'PAUSED';
  currentStreak: number;
  bestStreak: number;
  completionRate?: number;
  completedToday?: boolean;
  createdAt: string;
}

export interface HealthLog {
  id: string;
  userId: string;
  logDate: string;
  logType: 'EXERCISE' | 'WATER' | 'SLEEP' | 'WEIGHT';
  workoutType?: string;
  durationMinutes?: number;
  waterMl?: number;
  sleepHours?: number;
  weightKg?: number;
  notes?: string;
  createdAt: string;
}

export interface EducationSubject {
  id: string;
  userId: string;
  name: string;
  code?: string;
  color?: string;
  createdAt: string;
}

export interface EducationCourse {
  id: string;
  title: string;
  provider?: string;
  progress: number;
  status: 'NOT_STARTED' | 'IN_PROGRESS' | 'COMPLETED';
}

export interface StudySession {
  id: string;
  subjectId?: string;
  subjectName?: string;
  startTime: string;
  durationMinutes: number;
  notes?: string;
}

export interface EducationExam {
  id: string;
  title: string;
  examDate: string;
  isCompleted: boolean;
  notes?: string;
}

export interface Project {
  deadline?: string;
  id: string;
  userId: string;
  name: string;
  description?: string;
  category?: Category;
  priority?: Priority;
  status: 'PLANNING' | 'ACTIVE' | 'ON_HOLD' | 'COMPLETED' | 'CANCELLED';
  linkedGoalId?: string;
  color?: string;
  progressPercentage?: number;
  totalTasks?: number;
  completedTasks?: number;
  createdAt: string;
  updatedAt: string;
}

export interface Review {
  id: string;
  userId: string;
  reviewType: 'DAILY' | 'WEEKLY';
  reviewDate: string;
  wentWell?: string;
  didntGoWell?: string;
  toImprove?: string;
  nextPriorities?: string;
  productivityScore?: number;
}

export interface ProductivityScoreBreakdown {
  taskScoreComponent: number;
  habitScoreComponent: number;
  studyScoreComponent: number;
  healthScoreComponent: number;
  explanation: string;
}

export interface LifeOsV3Dashboard {
  productivityScore: number;
  scoreBreakdown: ProductivityScoreBreakdown;
  tasksCompletedToday: number;
  totalTasksToday: number;
  overdueTasksCount: number;
  habitsCompletedToday: number;
  totalActiveHabits: number;
  studyMinutesToday: number;
  workoutMinutesToday: number;
  waterMlToday: number;
  sleepHoursToday: number;
  todayExpenses: number;
  monthlyExpenses: number;
  budgetUtilizationPct: number;
  netWorth: number;
  todayTasks: Task[];
  activeGoals: Goal[];
  todayHabits: Habit[];
  activeProjects: Project[];
  topSubjects: EducationSubject[];
}
