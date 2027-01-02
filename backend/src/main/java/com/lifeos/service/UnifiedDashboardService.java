package com.lifeos.service;

import com.lifeos.dto.*;
import com.lifeos.finance.dto.FinanceDashboardSummaryDto;
import com.lifeos.finance.service.FinanceDashboardService;
import com.lifeos.model.HealthLog;
import com.lifeos.repository.HealthLogRepository;
import com.lifeos.repository.StudySessionRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class UnifiedDashboardService {

    private final TaskService taskService;
    private final GoalService goalService;
    private final HabitService habitService;
    private final FinanceDashboardService financeDashboardService;
    private final HealthLogRepository healthLogRepository;
    private final StudySessionRepository studySessionRepository;
    private final ProjectService projectService;
    private final EducationService educationService;

    @Transactional(readOnly = true)
    public LifeOsV3DashboardDto getUnifiedDashboard(String userId) {
        LocalDate today = LocalDate.now();
        LocalDateTime startOfDay = today.atStartOfDay();
        LocalDateTime endOfDay = today.atTime(23, 59, 59);

        // Tasks & Priorities
        List<TaskResponse> allTasks = taskService.getTasks(userId, null, null, null, null);
        List<TaskResponse> todayTasks = allTasks.stream()
                .filter(t -> (t.getDueDate() != null && t.getDueDate().equals(today)) || (t.getDueDate() == null && t.getStartDate() != null && t.getStartDate().equals(today)))
                .toList();

        int completedTasksToday = (int) todayTasks.stream().filter(t -> com.lifeos.model.TaskStatus.COMPLETED.equals(t.getStatus())).count();
        int totalTasksToday = todayTasks.size();

        int overdueCount = (int) allTasks.stream()
                .filter(t -> t.getDueDate() != null && t.getDueDate().isBefore(today) && !com.lifeos.model.TaskStatus.COMPLETED.equals(t.getStatus()))
                .count();

        // Habits
        List<HabitDto> habits = habitService.getUserHabits(userId).stream()
                .filter(h -> !"PAUSED".equals(h.getStatus()))
                .toList();
        int completedHabitsToday = (int) habits.stream().filter(HabitDto::isCompletedToday).count();
        int totalHabits = habits.size();

        // Study Time
        int studyMinutesToday = studySessionRepository.getTotalStudyMinutesByDateRange(userId, startOfDay, endOfDay);

        // Health
        List<HealthLog> healthLogs = healthLogRepository.findByUserIdAndLogDateOrderByCreatedAtDesc(userId, today);
        int workoutMinutesToday = healthLogs.stream()
                .filter(h -> "EXERCISE".equalsIgnoreCase(h.getLogType()) && h.getDurationMinutes() != null)
                .mapToInt(HealthLog::getDurationMinutes)
                .sum();

        int waterMlToday = healthLogs.stream()
                .filter(h -> "WATER".equalsIgnoreCase(h.getLogType()) && h.getWaterMl() != null)
                .mapToInt(HealthLog::getWaterMl)
                .sum();

        BigDecimal sleepHoursToday = healthLogs.stream()
                .filter(h -> "SLEEP".equalsIgnoreCase(h.getLogType()) && h.getSleepHours() != null)
                .map(HealthLog::getSleepHours)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        // Finance Overview
        FinanceDashboardSummaryDto financeSummary = financeDashboardService.getDashboardSummary(userId, today.withDayOfMonth(1), today);

        // Active Goals
        List<GoalResponse> activeGoals = goalService.getGoals(userId, null).stream()
                .filter(g -> com.lifeos.model.GoalStatus.IN_PROGRESS.equals(g.getStatus()))
                .toList();

        // Projects & Education
        List<ProjectDto> activeProjects = projectService.getUserProjects(userId);
        List<EducationSubjectDto> topSubjects = educationService.getUserSubjects(userId);

        // Empirical Transparent Productivity Score Calculation
        double taskScorePct = totalTasksToday > 0 ? (completedTasksToday / (double) totalTasksToday) : 0.0;
        int taskComp = (int) Math.round(taskScorePct * 35);

        double habitScorePct = totalHabits > 0 ? (completedHabitsToday / (double) totalHabits) : 0.0;
        int habitComp = (int) Math.round(habitScorePct * 35);

        double studyPct = Math.min(studyMinutesToday / 120.0, 1.0); // Target 2 hrs
        int studyComp = (int) Math.round(studyPct * 15);

        double healthPct = Math.min(workoutMinutesToday / 30.0, 1.0); // Target 30 mins
        int healthComp = (int) Math.round(healthPct * 15);

        int totalProductivityScore = Math.min(taskComp + habitComp + studyComp + healthComp, 100);

        LifeOsV3DashboardDto.ProductivityScoreBreakdown breakdown = LifeOsV3DashboardDto.ProductivityScoreBreakdown.builder()
                .taskScoreComponent(taskComp)
                .habitScoreComponent(habitComp)
                .studyScoreComponent(studyComp)
                .healthScoreComponent(healthComp)
                .explanation("Score calculated as: Tasks (35%) + Habits (35%) + Study Target (15%) + Health/Exercise (15%). Add tasks and habits to earn points.")
                .build();

        return LifeOsV3DashboardDto.builder()
                .productivityScore(totalProductivityScore)
                .scoreBreakdown(breakdown)
                .tasksCompletedToday(completedTasksToday)
                .totalTasksToday(totalTasksToday)
                .overdueTasksCount(overdueCount)
                .habitsCompletedToday(completedHabitsToday)
                .totalActiveHabits(totalHabits)
                .studyMinutesToday(studyMinutesToday)
                .workoutMinutesToday(workoutMinutesToday)
                .waterMlToday(waterMlToday)
                .sleepHoursToday(sleepHoursToday)
                .todayExpenses(financeDashboardService.getDashboardSummary(userId, today, today).getMonthlyExpenses())
                .monthlyExpenses(financeSummary.getMonthlyExpenses())
                .budgetUtilizationPct(financeSummary.getBudgetUtilizationPercentage())
                .netWorth(financeSummary.getNetWorth())
                .todayTasks(todayTasks)
                .activeGoals(activeGoals)
                .todayHabits(habits)
                .activeProjects(activeProjects)
                .topSubjects(topSubjects)
                .build();
    }
}
