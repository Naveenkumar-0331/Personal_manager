package com.lifeos.dto;

import com.lifeos.finance.dto.FinanceDashboardSummaryDto;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class LifeOsV3DashboardDto {
    // Transparent Productivity Score
    private int productivityScore;
    private ProductivityScoreBreakdown scoreBreakdown;

    // Today Metrics
    private int tasksCompletedToday;
    private int totalTasksToday;
    private int overdueTasksCount;
    private int habitsCompletedToday;
    private int totalActiveHabits;
    private int studyMinutesToday;
    private int workoutMinutesToday;
    private int waterMlToday;
    private BigDecimal sleepHoursToday;

    // Finance Overview Widget
    private BigDecimal todayExpenses;
    private BigDecimal monthlyExpenses;
    private BigDecimal budgetUtilizationPct;
    private BigDecimal netWorth;

    // Lists
    private List<TaskResponse> todayTasks;
    private List<GoalResponse> activeGoals;
    private List<HabitDto> todayHabits;
    private List<ProjectDto> activeProjects;
    private List<EducationSubjectDto> topSubjects;

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class ProductivityScoreBreakdown {
        private int taskScoreComponent;
        private int habitScoreComponent;
        private int studyScoreComponent;
        private int healthScoreComponent;
        private String explanation;
    }
}
