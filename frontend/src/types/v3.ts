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
  isPaused: boolean;
  currentStreak: number;
  bestStreak: number;
  completionRate?: number;
  isCompletedToday?: boolean;
  createdAt: string;
}

export interface HabitLog {
  id: string;
  habitId: string;
  userId: string;
  logDate: string;
  status: 'COMPLETED' | 'SKIPPED' | 'MISSED';
  note?: string;
  createdAt: string;
}

export interface HealthLog {
  id: string;
  userId: string;
  logDate: string;
  logType: 'EXERCISE' | 'WATER' | 'SLEEP' | 'WEIGHT';
  activityName?: string;
  durationMinutes?: number;
  waterMl?: number;
  sleepHours?: number;
  sleepQuality?: string;
  weightKg?: number;
  notes?: string;
  createdAt: string;
}

export interface WellnessGoal {
  id: string;
  userId: string;
  metricType: 'EXERCISE_MINS' | 'WATER_ML' | 'SLEEP_HOURS' | 'WEIGHT_KG';
  targetValue: number;
  unit: string;
  horizon: 'DAILY' | 'WEEKLY' | 'MONTHLY';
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
  userId: string;
  subjectId?: string;
  title: string;
  provider?: string;
  status: 'NOT_STARTED' | 'IN_PROGRESS' | 'COMPLETED';
  totalModules?: number;
  completedModules?: number;
  targetCompletionDate?: string;
  notes?: string;
  createdAt: string;
}

export interface StudySession {
  id: string;
  userId: string;
  subjectId?: string;
  courseId?: string;
  title: string;
  durationMinutes: number;
  sessionDate: string;
  notes?: string;
  createdAt: string;
}

export interface EducationExam {
  id: string;
  userId: string;
  subjectId?: string;
  title: string;
  examDate: string;
  targetGrade?: string;
  achievedGrade?: string;
  weightPercentage?: number;
  isCompleted: boolean;
  notes?: string;
  createdAt: string;
}

export interface Project {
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
  moodRating?: number;
  productivityRating?: number;
  wins?: string;
  challenges?: string;
  lessonLearned?: string;
  focusForTomorrow?: string;
  createdAt: string;
}

export interface NotificationItem {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: 'INFO' | 'TASK_REMINDER' | 'GOAL_MILESTONE' | 'HABIT_STREAK' | 'FINANCE_ALERT' | 'EXAM_REMINDER';
  isRead: boolean;
  linkUrl?: string;
  createdAt: string;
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
