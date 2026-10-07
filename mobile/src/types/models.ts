export type Category = 'WORK' | 'STUDY' | 'PERSONAL' | 'HEALTH' | 'FINANCE' | 'OTHER';
export type Priority = 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';
export type TaskStatus = 'TO_DO' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED';

export type GoalHorizon = 'DAILY' | 'WEEKLY' | 'MONTHLY' | 'YEARLY' | 'LIFETIME';
export type GoalStatus = 'NOT_STARTED' | 'IN_PROGRESS' | 'COMPLETED' | 'PAUSED';

export interface User {
  id: string;
  email: string;
  fullName: string;
}

export interface AuthResponse {
  token: string;
  user: User;
}

export interface Subtask {
  id?: string;
  title: string;
  completed: boolean;
}

export interface Task {
  id: string;
  userId: string;
  title: string;
  description?: string;
  category: Category;
  priority: Priority;
  dueDate?: string;
  startDate?: string;
  scheduledTime?: string;
  estimatedDurationMinutes?: number;
  status: TaskStatus;
  linkedGoalId?: string;
  projectId?: string;
  rewardIssued?: boolean;
  monetaryRewardAmount?: number;
  tags?: string;
  subtasks?: Subtask[];
  createdAt: string;
  completedAt?: string;
}

export interface Goal {
  id: string;
  userId: string;
  title: string;
  description?: string;
  motivation?: string;
  horizon: GoalHorizon;
  status: GoalStatus;
  targetValue?: number;
  currentValue?: number;
  unit?: string;
  calculatedProgress?: number;
  milestones?: { id?: string; title: string; completed: boolean }[];
  startDate?: string;
  createdAt: string;
}

export interface Habit {
  id: string;
  userId: string;
  name: string;
  description?: string;
  frequency: 'DAILY' | 'WEEKLY' | 'CUSTOM';
  isPaused: boolean;
  currentStreak: number;
  bestStreak: number;
  isCompletedToday?: boolean;
  createdAt: string;
}

export interface FinancialAccount {
  id: string;
  userId: string;
  name: string;
  accountType: 'BANK' | 'CASH' | 'CREDIT_CARD' | 'INVESTMENT' | 'OTHER';
  balance: number;
  currency: string;
  isDefault?: boolean;
  accountNumberMasked?: string;
}

export interface FinancialTransaction {
  id: string;
  userId: string;
  accountId: string;
  accountName?: string;
  transactionType: 'INCOME' | 'EXPENSE' | 'TRANSFER';
  amount: number;
  currency: string;
  category: string;
  description?: string;
  transactionDate: string;
  createdAt: string;
}

export interface Budget {
  id: string;
  userId: string;
  category: string;
  monthlyLimit: number;
  spentAmount: number;
  periodMonth: string; // YYYY-MM
}

export interface Investment {
  id: string;
  userId: string;
  name: string;
  symbol?: string;
  investmentType: 'STOCK' | 'MUTUAL_FUND' | 'SIP' | 'FIXED_DEPOSIT' | 'GOLD' | 'OTHER';
  investedAmount: number;
  currentValue: number;
  returnsPct?: number;
  notes?: string;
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
  weightKg?: number;
  notes?: string;
  createdAt: string;
}

export interface EducationSubject {
  id: string;
  userId: string;
  name: string;
  code?: string;
}

export interface EducationCourse {
  id: string;
  userId: string;
  title: string;
  provider?: string;
  status: 'NOT_STARTED' | 'IN_PROGRESS' | 'COMPLETED';
}

export interface StudySession {
  id: string;
  userId: string;
  title: string;
  durationMinutes: number;
  sessionDate: string;
  notes?: string;
}

export interface EducationExam {
  id: string;
  userId: string;
  title: string;
  examDate: string;
  isCompleted: boolean;
}

export interface Project {
  id: string;
  userId: string;
  name: string;
  description?: string;
  status: 'PLANNING' | 'ACTIVE' | 'ON_HOLD' | 'COMPLETED' | 'CANCELLED';
  progressPercentage?: number;
  totalTasks?: number;
  completedTasks?: number;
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
  focusForTomorrow?: string;
}

export interface BucketListItem {
  id: string;
  userId: string;
  name: string;
  estimatedPrice: number;
  currency: string;
  status: 'WANT' | 'SAVING' | 'READY_TO_BUY' | 'PURCHASED';
  category?: string;
}

export interface RewardWalletSummary {
  availableMonetaryBalance: number;
  totalMonetaryEarned: number;
  totalMonetaryRedeemed: number;
  preferredCurrency: string;
}

export interface NotificationItem {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: string;
  isRead: boolean;
  createdAt: string;
}

export interface LifeOsV3Dashboard {
  productivityScore: number;
  scoreBreakdown?: {
    taskScoreComponent: number;
    habitScoreComponent: number;
    studyScoreComponent: number;
    healthScoreComponent: number;
    explanation: string;
  };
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
  netWorth: number;
  todayTasks: Task[];
  activeGoals: Goal[];
  todayHabits: Habit[];
  activeProjects: Project[];
}
