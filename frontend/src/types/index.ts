export type Category = 'WORK' | 'STUDY' | 'PERSONAL' | 'HEALTH' | 'FINANCE' | 'OTHER';
export type Priority = 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';
export type TaskStatus = 'TO_DO' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED';
export type RecurringRule = 'NONE' | 'DAILY' | 'WEEKLY' | 'MONTHLY' | 'CUSTOM';
export type RecurringFrom = 'SCHEDULED_DATE' | 'COMPLETION_DATE';

export type GoalHorizon = 'DAILY' | 'WEEKLY' | 'MONTHLY' | 'YEARLY' | 'LIFETIME';
export type GoalType = 'TASK_BASED' | 'MEASURABLE';
export type GoalStatus = 'NOT_STARTED' | 'IN_PROGRESS' | 'COMPLETED' | 'PAUSED';

export type TransactionType =
  | 'EARNED_MONETARY'
  | 'REDEEMED_MONETARY'
  | 'EARNED_NON_MONETARY'
  | 'ENJOYED_NON_MONETARY'
  | 'ADJUSTMENT'
  | 'REVERSAL';

export type TransactionStatus = 'COMPLETED' | 'REVERSED';

export type RewardTargetType = 'MONETARY_SAVINGS' | 'NON_MONETARY_COUNT' | 'TASK_COUNT';
export type RewardTargetStatus = 'IN_PROGRESS' | 'ACHIEVED';

export type BucketListStatus = 'WANT' | 'SAVING' | 'READY_TO_BUY' | 'PURCHASED' | 'REMOVED';

export type Theme = 'LIGHT' | 'DARK' | 'SYSTEM';
export type WeekStart = 'MONDAY' | 'SUNDAY';

export interface UserPreferences {
  timeZone: string;
  preferredCurrency: string;
  weekStart: WeekStart;
  theme: Theme;
  dailyProductivityTarget: number;
}

export interface User {
  id: string;
  email: string;
  fullName: string;
  preferences: UserPreferences;
}

export interface Subtask {
  id?: string;
  title: string;
  completed: boolean;
  position?: number;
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
  recurringRule: RecurringRule;
  recurringFrom: RecurringFrom;
  linkedGoalId?: string;
  projectId?: string;
  parentTaskId?: string;
  rewardIssued: boolean;
  monetaryRewardAmount?: number;
  monetaryRewardCurrency?: string;
  monetaryRewardNote?: string;
  nonMonetaryRewardName?: string;
  nonMonetaryRewardDescription?: string;
  nonMonetaryRewardValue?: number;
  nonMonetaryRewardEmoji?: string;
  tags?: string;
  subtasks: Subtask[];
  createdAt: string;
  updatedAt: string;
  completedAt?: string;
}

export interface GoalMilestone {
  id?: string;
  title: string;
  completed: boolean;
  targetDate?: string;
}

export interface Goal {
  id: string;
  userId: string;
  title: string;
  description?: string;
  motivation?: string;
  horizon: GoalHorizon;
  goalType: GoalType;
  startDate: string;
  targetDate?: string;
  status: GoalStatus;
  targetValue?: number;
  currentValue?: number;
  unit?: string;
  category?: Category;
  icon?: string;
  calculatedProgress?: number;
  progressExplanation?: string;
  milestones: GoalMilestone[];
  linkedTasks?: Task[];
  createdAt: string;
  updatedAt: string;
}

export interface RewardTransaction {
  id: string;
  userId: string;
  amount: number;
  currency: string;
  transactionType: TransactionType;
  sourceTaskId?: string;
  nonMonetaryRewardName?: string;
  nonMonetaryRewardEmoji?: string;
  description: string;
  status: TransactionStatus;
  referenceTransactionId?: string;
  createdAt: string;
}

export interface RewardTarget {
  id: string;
  userId: string;
  title: string;
  targetType: RewardTargetType;
  targetAmount: number;
  currentAmount: number;
  status: RewardTargetStatus;
  progressPercentage?: number;
  createdAt: string;
  updatedAt: string;
}

export interface RewardWalletSummary {
  totalMonetaryEarned: number;
  availableMonetaryBalance: number;
  totalMonetaryRedeemed: number;
  totalNonMonetaryEarned: number;
  totalNonMonetaryEnjoyed: number;
  preferredCurrency: string;
  activeTargets: RewardTarget[];
  recentTransactions: RewardTransaction[];
}

export interface BucketListItem {
  id: string;
  userId: string;
  name: string;
  description?: string;
  category: Category;
  imageUrl?: string;
  estimatedPrice: number;
  currency: string;
  productUrl?: string;
  priority: Priority;
  dateAdded: string;
  targetPurchaseDate?: string;
  status: BucketListStatus;
  linkedGoalId?: string;
  linkedRewardTargetId?: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface DailyActivity {
  dayName: string;
  date: string;
  completedCount: number;
  totalCount: number;
}

export interface DashboardSummary {
  greeting: string;
  currentDateFormatted: string;
  completedTasksToday: number;
  totalTasksToday: number;
  dailyProgressPercentage: number;
  remainingTasksToday: number;
  overdueTasks: Task[];
  todayTasks: Task[];
  weeklyActivity: DailyActivity[];
  activeGoals: Goal[];
  availableMonetaryBalance: number;
  preferredCurrency: string;
  nextRewardTarget?: RewardTarget;
  motivationalMessage: string;
}

export interface TrendDataPoint {
  date: string;
  count: number;
}

export interface RewardDataPoint {
  date: string;
  amount: number;
}

export interface InsightsSummary {
  completedToday: number;
  completedThisWeek: number;
  completedThisMonth: number;
  completionRateToday: number;
  completionRateThisWeek: number;
  completionRateThisMonth: number;
  categoryBreakdown: Record<string, number>;
  currentStreak: number;
  bestStreak: number;
  completionTrend: TrendDataPoint[];
  rewardEarningsTrend: RewardDataPoint[];
  totalGoals: number;
  completedGoals: number;
  inProgressGoals: number;
  totalMonetaryEarned: number;
  totalMonetaryRedeemed: number;
}
