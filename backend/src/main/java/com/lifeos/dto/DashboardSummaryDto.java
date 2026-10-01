package com.lifeos.dto;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;

public class DashboardSummaryDto {
    private String greeting;
    private String currentDateFormatted;
    private long completedTasksToday;
    private long totalTasksToday;
    private double dailyProgressPercentage;
    private long remainingTasksToday;
    private List<TaskResponse> overdueTasks = new ArrayList<>();
    private List<TaskResponse> todayTasks = new ArrayList<>();
    private List<DailyActivityDto> weeklyActivity = new ArrayList<>();
    private List<GoalResponse> activeGoals = new ArrayList<>();
    private BigDecimal availableMonetaryBalance;
    private String preferredCurrency;
    private RewardTargetResponse nextRewardTarget;
    private String motivationalMessage;

    public DashboardSummaryDto() {}

    public String getGreeting() { return greeting; }
    public void setGreeting(String greeting) { this.greeting = greeting; }

    public String getCurrentDateFormatted() { return currentDateFormatted; }
    public void setCurrentDateFormatted(String currentDateFormatted) { this.currentDateFormatted = currentDateFormatted; }

    public long getCompletedTasksToday() { return completedTasksToday; }
    public void setCompletedTasksToday(long completedTasksToday) { this.completedTasksToday = completedTasksToday; }

    public long getTotalTasksToday() { return totalTasksToday; }
    public void setTotalTasksToday(long totalTasksToday) { this.totalTasksToday = totalTasksToday; }

    public double getDailyProgressPercentage() { return dailyProgressPercentage; }
    public void setDailyProgressPercentage(double dailyProgressPercentage) { this.dailyProgressPercentage = dailyProgressPercentage; }

    public long getRemainingTasksToday() { return remainingTasksToday; }
    public void setRemainingTasksToday(long remainingTasksToday) { this.remainingTasksToday = remainingTasksToday; }

    public List<TaskResponse> getOverdueTasks() { return overdueTasks; }
    public void setOverdueTasks(List<TaskResponse> overdueTasks) { this.overdueTasks = overdueTasks; }

    public List<TaskResponse> getTodayTasks() { return todayTasks; }
    public void setTodayTasks(List<TaskResponse> todayTasks) { this.todayTasks = todayTasks; }

    public List<DailyActivityDto> getWeeklyActivity() { return weeklyActivity; }
    public void setWeeklyActivity(List<DailyActivityDto> weeklyActivity) { this.weeklyActivity = weeklyActivity; }

    public List<GoalResponse> getActiveGoals() { return activeGoals; }
    public void setActiveGoals(List<GoalResponse> activeGoals) { this.activeGoals = activeGoals; }

    public BigDecimal getAvailableMonetaryBalance() { return availableMonetaryBalance; }
    public void setAvailableMonetaryBalance(BigDecimal availableMonetaryBalance) { this.availableMonetaryBalance = availableMonetaryBalance; }

    public String getPreferredCurrency() { return preferredCurrency; }
    public void setPreferredCurrency(String preferredCurrency) { this.preferredCurrency = preferredCurrency; }

    public RewardTargetResponse getNextRewardTarget() { return nextRewardTarget; }
    public void setNextRewardTarget(RewardTargetResponse nextRewardTarget) { this.nextRewardTarget = nextRewardTarget; }

    public String getMotivationalMessage() { return motivationalMessage; }
    public void setMotivationalMessage(String motivationalMessage) { this.motivationalMessage = motivationalMessage; }

    public static class DailyActivityDto {
        private String dayName;
        private String date;
        private long completedCount;
        private long totalCount;

        public DailyActivityDto() {}

        public DailyActivityDto(String dayName, String date, long completedCount, long totalCount) {
            this.dayName = dayName;
            this.date = date;
            this.completedCount = completedCount;
            this.totalCount = totalCount;
        }

        public String getDayName() { return dayName; }
        public void setDayName(String dayName) { this.dayName = dayName; }

        public String getDate() { return date; }
        public void setDate(String date) { this.date = date; }

        public long getCompletedCount() { return completedCount; }
        public void setCompletedCount(long completedCount) { this.completedCount = completedCount; }

        public long getTotalCount() { return totalCount; }
        public void setTotalCount(long totalCount) { this.totalCount = totalCount; }
    }
}
