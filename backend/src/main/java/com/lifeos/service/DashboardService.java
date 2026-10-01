package com.lifeos.service;

import com.lifeos.dto.DashboardSummaryDto;
import com.lifeos.dto.GoalResponse;
import com.lifeos.dto.RewardTargetResponse;
import com.lifeos.dto.TaskResponse;
import com.lifeos.model.Task;
import com.lifeos.model.TaskStatus;
import com.lifeos.model.User;
import com.lifeos.model.UserPreference;
import com.lifeos.repository.GoalRepository;
import com.lifeos.repository.RewardTransactionRepository;
import com.lifeos.repository.TaskRepository;
import com.lifeos.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalTime;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class DashboardService {

    private final UserRepository userRepository;
    private final TaskRepository taskRepository;
    private final GoalRepository goalRepository;
    private final RewardTransactionRepository rewardTransactionRepository;
    private final TaskService taskService;
    private final GoalService goalService;
    private final RewardService rewardService;

    public DashboardService(UserRepository userRepository,
                            TaskRepository taskRepository,
                            GoalRepository goalRepository,
                            RewardTransactionRepository rewardTransactionRepository,
                            TaskService taskService,
                            GoalService goalService,
                            RewardService rewardService) {
        this.userRepository = userRepository;
        this.taskRepository = taskRepository;
        this.goalRepository = goalRepository;
        this.rewardTransactionRepository = rewardTransactionRepository;
        this.taskService = taskService;
        this.goalService = goalService;
        this.rewardService = rewardService;
    }

    @Transactional(readOnly = true)
    public DashboardSummaryDto getDashboardSummary(String userId) {
        User user = userRepository.findById(userId).orElse(null);
        String name = user != null ? user.getFullName() : "Friend";

        LocalTime nowTime = LocalTime.now();
        String timeOfDay = "day";
        if (nowTime.isBefore(LocalTime.NOON)) {
            timeOfDay = "morning";
        } else if (nowTime.isBefore(LocalTime.of(17, 0))) {
            timeOfDay = "afternoon";
        } else {
            timeOfDay = "evening";
        }

        String greeting = "Good " + timeOfDay + ", " + name + "! Ready to make progress?";

        LocalDate today = LocalDate.now();
        DateTimeFormatter formatter = DateTimeFormatter.ofPattern("EEEE, MMMM d, yyyy");
        String currentDateFormatted = today.format(formatter);

        // Fetch Today Tasks
        List<Task> todayTaskList = taskRepository.findByUserIdAndDueDate(userId, today);
        long totalToday = todayTaskList.size();
        long completedToday = todayTaskList.stream().filter(t -> t.getStatus() == TaskStatus.COMPLETED).count();
        long remainingToday = totalToday - completedToday;
        double progressPct = totalToday > 0 ? (double) completedToday / totalToday * 100.0 : 0.0;
        progressPct = Math.round(progressPct * 10.0) / 10.0;

        List<TaskResponse> todayTaskResponses = todayTaskList.stream()
                .map(taskService::mapTaskToResponse)
                .collect(Collectors.toList());

        // Fetch Overdue Tasks
        List<Task> overdueTaskList = taskRepository.findOverdueTasks(userId, today);
        List<TaskResponse> overdueTaskResponses = overdueTaskList.stream()
                .map(taskService::mapTaskToResponse)
                .collect(Collectors.toList());

        // Weekly activity calculation (last 7 days)
        List<DashboardSummaryDto.DailyActivityDto> weeklyActivity = new ArrayList<>();
        DateTimeFormatter dayFormatter = DateTimeFormatter.ofPattern("EEE");
        DateTimeFormatter shortDateFormatter = DateTimeFormatter.ofPattern("MMM d");
        for (int i = 6; i >= 0; i--) {
            LocalDate day = today.minusDays(i);
            long dayTotal = taskRepository.countByUserIdAndDueDate(userId, day);
            long dayCompleted = taskRepository.countCompletedByUserIdAndDueDate(userId, day);
            weeklyActivity.add(new DashboardSummaryDto.DailyActivityDto(
                    day.format(dayFormatter),
                    day.format(shortDateFormatter),
                    dayCompleted,
                    dayTotal
            ));
        }

        // Active Goals
        List<GoalResponse> activeGoals = goalService.getGoals(userId, null).stream()
                .limit(4)
                .collect(Collectors.toList());

        // Reward Balance & Targets
        BigDecimal totalEarned = rewardTransactionRepository.sumTotalMonetaryEarned(userId);
        BigDecimal totalRedeemed = rewardTransactionRepository.sumTotalMonetaryRedeemed(userId);
        BigDecimal adjustments = rewardTransactionRepository.sumTotalAdjustments(userId);
        BigDecimal availableBalance = totalEarned.subtract(totalRedeemed).add(adjustments);
        if (availableBalance.compareTo(BigDecimal.ZERO) < 0) availableBalance = BigDecimal.ZERO;

        String currency = user != null && user.getUserPreference() != null ?
                user.getUserPreference().getPreferredCurrency() : "INR";

        List<RewardTargetResponse> targets = rewardService.getTargets(userId);
        RewardTargetResponse nextTarget = targets.isEmpty() ? null : targets.get(0);

        // Motivational Message
        String motivation;
        if (totalToday == 0) {
            motivation = "Clean slate! Add your key priorities for today and start building momentum.";
        } else if (completedToday == totalToday) {
            motivation = "Awesome job! You've completed all scheduled tasks for today. Take time to enjoy your rewards!";
        } else if (completedToday > 0) {
            motivation = "Great momentum! You've finished " + completedToday + " of " + totalToday + " tasks today. Keep going!";
        } else if (!overdueTaskResponses.isEmpty()) {
            motivation = "You have " + overdueTaskResponses.size() + " overdue task(s) needing attention. Let's tackle them first!";
        } else {
            motivation = "Focus on one step at a time. Pick your highest priority task to start!";
        }

        DashboardSummaryDto dto = new DashboardSummaryDto();
        dto.setGreeting(greeting);
        dto.setCurrentDateFormatted(currentDateFormatted);
        dto.setCompletedTasksToday(completedToday);
        dto.setTotalTasksToday(totalToday);
        dto.setDailyProgressPercentage(progressPct);
        dto.setRemainingTasksToday(remainingToday);
        dto.setTodayTasks(todayTaskResponses);
        dto.setOverdueTasks(overdueTaskResponses);
        dto.setWeeklyActivity(weeklyActivity);
        dto.setActiveGoals(activeGoals);
        dto.setAvailableMonetaryBalance(availableBalance);
        dto.setPreferredCurrency(currency);
        dto.setNextRewardTarget(nextTarget);
        dto.setMotivationalMessage(motivation);

        return dto;
    }
}
