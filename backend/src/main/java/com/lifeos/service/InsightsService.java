package com.lifeos.service;

import com.lifeos.dto.GoalResponse;
import com.lifeos.dto.InsightsSummaryDto;
import com.lifeos.model.GoalStatus;
import com.lifeos.model.RewardTransaction;
import com.lifeos.model.Task;
import com.lifeos.model.TaskStatus;
import com.lifeos.model.TransactionType;
import com.lifeos.repository.GoalRepository;
import com.lifeos.repository.RewardTransactionRepository;
import com.lifeos.repository.TaskRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.time.format.DateTimeFormatter;
import java.util.*;

@Service
public class InsightsService {

    private final TaskRepository taskRepository;
    private final GoalRepository goalRepository;
    private final RewardTransactionRepository rewardTransactionRepository;
    private final GoalService goalService;

    public InsightsService(TaskRepository taskRepository,
                           GoalRepository goalRepository,
                           RewardTransactionRepository rewardTransactionRepository,
                           GoalService goalService) {
        this.taskRepository = taskRepository;
        this.goalRepository = goalRepository;
        this.rewardTransactionRepository = rewardTransactionRepository;
        this.goalService = goalService;
    }

    @Transactional(readOnly = true)
    public InsightsSummaryDto getInsights(String userId) {
        LocalDate today = LocalDate.now();
        LocalDateTime todayStart = today.atStartOfDay();
        LocalDateTime todayEnd = today.atTime(LocalTime.MAX);

        LocalDate weekStart = today.minusDays(6);
        LocalDateTime weekStartDateTime = weekStart.atStartOfDay();

        LocalDate monthStart = today.minusDays(29);
        LocalDateTime monthStartDateTime = monthStart.atStartOfDay();

        // 1. Completion Counts
        long completedToday = taskRepository.countCompletedInPeriod(userId, todayStart, todayEnd);
        long completedThisWeek = taskRepository.countCompletedInPeriod(userId, weekStartDateTime, todayEnd);
        long completedThisMonth = taskRepository.countCompletedInPeriod(userId, monthStartDateTime, todayEnd);

        // 2. Completion Rates (tasks due in period excluding cancelled)
        long dueToday = taskRepository.countDueInPeriodExcludingCancelled(userId, today, today);
        long dueWeek = taskRepository.countDueInPeriodExcludingCancelled(userId, weekStart, today);
        long dueMonth = taskRepository.countDueInPeriodExcludingCancelled(userId, monthStart, today);

        double rateToday = dueToday > 0 ? Math.min(100.0, (double) completedToday / dueToday * 100.0) : (completedToday > 0 ? 100.0 : 0.0);
        double rateWeek = dueWeek > 0 ? Math.min(100.0, (double) completedThisWeek / dueWeek * 100.0) : (completedThisWeek > 0 ? 100.0 : 0.0);
        double rateMonth = dueMonth > 0 ? Math.min(100.0, (double) completedThisMonth / dueMonth * 100.0) : (completedThisMonth > 0 ? 100.0 : 0.0);

        // 3. Category Breakdown
        List<Object[]> catCounts = taskRepository.countCompletedByCategory(userId);
        Map<String, Long> categoryBreakdown = new HashMap<>();
        for (Object[] row : catCounts) {
            if (row[0] != null && row[1] != null) {
                categoryBreakdown.put(row[0].toString(), (Long) row[1]);
            }
        }

        // 4. Streak Calculation
        List<Task> allCompletedTasks = taskRepository.findByUserIdAndCompletedAtGreaterThanEqualAndStatus(
                userId, monthStartDateTime.minusDays(60), TaskStatus.COMPLETED);

        Set<LocalDate> completedDates = new HashSet<>();
        for (Task t : allCompletedTasks) {
            if (t.getCompletedAt() != null) {
                completedDates.add(t.getCompletedAt().toLocalDate());
            }
        }

        int currentStreak = 0;
        LocalDate checkDate = today;
        if (!completedDates.contains(today)) {
            checkDate = today.minusDays(1);
        }

        while (completedDates.contains(checkDate)) {
            currentStreak++;
            checkDate = checkDate.minusDays(1);
        }

        int bestStreak = currentStreak;
        int tempStreak = 0;
        LocalDate earliest = today.minusDays(90);
        for (LocalDate d = earliest; !d.isAfter(today); d = d.plusDays(1)) {
            if (completedDates.contains(d)) {
                tempStreak++;
                if (tempStreak > bestStreak) bestStreak = tempStreak;
            } else {
                tempStreak = 0;
            }
        }

        // 5. Completion Trend (last 14 days)
        DateTimeFormatter trendFormatter = DateTimeFormatter.ofPattern("MMM d");
        List<InsightsSummaryDto.TrendDataPoint> completionTrend = new ArrayList<>();
        for (int i = 13; i >= 0; i--) {
            LocalDate d = today.minusDays(i);
            LocalDateTime start = d.atStartOfDay();
            LocalDateTime end = d.atTime(LocalTime.MAX);
            long count = taskRepository.countCompletedInPeriod(userId, start, end);
            completionTrend.add(new InsightsSummaryDto.TrendDataPoint(d.format(trendFormatter), count));
        }

        // 6. Reward Earnings Trend (last 14 days)
        List<RewardTransaction> transactions = rewardTransactionRepository.findByUserIdOrderByCreatedAtDesc(userId);
        Map<String, BigDecimal> dailyRewardsMap = new HashMap<>();
        for (RewardTransaction tx : transactions) {
            if (tx.getTransactionType() == TransactionType.EARNED_MONETARY && tx.getCreatedAt() != null) {
                String dateKey = tx.getCreatedAt().toLocalDate().format(trendFormatter);
                dailyRewardsMap.put(dateKey, dailyRewardsMap.getOrDefault(dateKey, BigDecimal.ZERO).add(tx.getAmount()));
            }
        }

        List<InsightsSummaryDto.RewardDataPoint> rewardEarningsTrend = new ArrayList<>();
        for (int i = 13; i >= 0; i--) {
            String dateKey = today.minusDays(i).format(trendFormatter);
            BigDecimal amt = dailyRewardsMap.getOrDefault(dateKey, BigDecimal.ZERO);
            rewardEarningsTrend.add(new InsightsSummaryDto.RewardDataPoint(dateKey, amt));
        }

        // 7. Goals Summary
        List<GoalResponse> goals = goalService.getGoals(userId, null);
        long totalGoals = goals.size();
        long completedGoals = goals.stream().filter(g -> g.getStatus() == GoalStatus.COMPLETED).count();
        long inProgressGoals = goals.stream().filter(g -> g.getStatus() == GoalStatus.IN_PROGRESS).count();

        // 8. Financial Reward Totals
        BigDecimal totalMonetaryEarned = rewardTransactionRepository.sumTotalMonetaryEarned(userId);
        BigDecimal totalMonetaryRedeemed = rewardTransactionRepository.sumTotalMonetaryRedeemed(userId);

        InsightsSummaryDto dto = new InsightsSummaryDto();
        dto.setCompletedToday(completedToday);
        dto.setCompletedThisWeek(completedThisWeek);
        dto.setCompletedThisMonth(completedThisMonth);
        dto.setCompletionRateToday(Math.round(rateToday * 10.0) / 10.0);
        dto.setCompletionRateThisWeek(Math.round(rateWeek * 10.0) / 10.0);
        dto.setCompletionRateThisMonth(Math.round(rateMonth * 10.0) / 10.0);
        dto.setCategoryBreakdown(categoryBreakdown);
        dto.setCurrentStreak(currentStreak);
        dto.setBestStreak(bestStreak);
        dto.setCompletionTrend(completionTrend);
        dto.setRewardEarningsTrend(rewardEarningsTrend);
        dto.setTotalGoals(totalGoals);
        dto.setCompletedGoals(completedGoals);
        dto.setInProgressGoals(inProgressGoals);
        dto.setTotalMonetaryEarned(totalMonetaryEarned);
        dto.setTotalMonetaryRedeemed(totalMonetaryRedeemed);

        return dto;
    }
}
