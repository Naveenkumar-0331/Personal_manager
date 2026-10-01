package com.lifeos.dto;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

public class InsightsSummaryDto {
    private long completedToday;
    private long completedThisWeek;
    private long completedThisMonth;

    private double completionRateToday;
    private double completionRateThisWeek;
    private double completionRateThisMonth;

    private Map<String, Long> categoryBreakdown = new HashMap<>();

    private int currentStreak;
    private int bestStreak;

    private List<TrendDataPoint> completionTrend = new ArrayList<>();
    private List<RewardDataPoint> rewardEarningsTrend = new ArrayList<>();

    private long totalGoals;
    private long completedGoals;
    private long inProgressGoals;

    private BigDecimal totalMonetaryEarned;
    private BigDecimal totalMonetaryRedeemed;

    public InsightsSummaryDto() {}

    public long getCompletedToday() { return completedToday; }
    public void setCompletedToday(long completedToday) { this.completedToday = completedToday; }

    public long getCompletedThisWeek() { return completedThisWeek; }
    public void setCompletedThisWeek(long completedThisWeek) { this.completedThisWeek = completedThisWeek; }

    public long getCompletedThisMonth() { return completedThisMonth; }
    public void setCompletedThisMonth(long completedThisMonth) { this.completedThisMonth = completedThisMonth; }

    public double getCompletionRateToday() { return completionRateToday; }
    public void setCompletionRateToday(double completionRateToday) { this.completionRateToday = completionRateToday; }

    public double getCompletionRateThisWeek() { return completionRateThisWeek; }
    public void setCompletionRateThisWeek(double completionRateThisWeek) { this.completionRateThisWeek = completionRateThisWeek; }

    public double getCompletionRateThisMonth() { return completionRateThisMonth; }
    public void setCompletionRateThisMonth(double completionRateThisMonth) { this.completionRateThisMonth = completionRateThisMonth; }

    public Map<String, Long> getCategoryBreakdown() { return categoryBreakdown; }
    public void setCategoryBreakdown(Map<String, Long> categoryBreakdown) { this.categoryBreakdown = categoryBreakdown; }

    public int getCurrentStreak() { return currentStreak; }
    public void setCurrentStreak(int currentStreak) { this.currentStreak = currentStreak; }

    public int getBestStreak() { return bestStreak; }
    public void setBestStreak(int bestStreak) { this.bestStreak = bestStreak; }

    public List<TrendDataPoint> getCompletionTrend() { return completionTrend; }
    public void setCompletionTrend(List<TrendDataPoint> completionTrend) { this.completionTrend = completionTrend; }

    public List<RewardDataPoint> getRewardEarningsTrend() { return rewardEarningsTrend; }
    public void setRewardEarningsTrend(List<RewardDataPoint> rewardEarningsTrend) { this.rewardEarningsTrend = rewardEarningsTrend; }

    public long getTotalGoals() { return totalGoals; }
    public void setTotalGoals(long totalGoals) { this.totalGoals = totalGoals; }

    public long getCompletedGoals() { return completedGoals; }
    public void setCompletedGoals(long completedGoals) { this.completedGoals = completedGoals; }

    public long getInProgressGoals() { return inProgressGoals; }
    public void setInProgressGoals(long inProgressGoals) { this.inProgressGoals = inProgressGoals; }

    public BigDecimal getTotalMonetaryEarned() { return totalMonetaryEarned; }
    public void setTotalMonetaryEarned(BigDecimal totalMonetaryEarned) { this.totalMonetaryEarned = totalMonetaryEarned; }

    public BigDecimal getTotalMonetaryRedeemed() { return totalMonetaryRedeemed; }
    public void setTotalMonetaryRedeemed(BigDecimal totalMonetaryRedeemed) { this.totalMonetaryRedeemed = totalMonetaryRedeemed; }

    public static class TrendDataPoint {
        private String date;
        private long count;

        public TrendDataPoint() {}
        public TrendDataPoint(String date, long count) {
            this.date = date;
            this.count = count;
        }

        public String getDate() { return date; }
        public void setDate(String date) { this.date = date; }

        public long getCount() { return count; }
        public void setCount(long count) { this.count = count; }
    }

    public static class RewardDataPoint {
        private String date;
        private BigDecimal amount;

        public RewardDataPoint() {}
        public RewardDataPoint(String date, BigDecimal amount) {
            this.date = date;
            this.amount = amount;
        }

        public String getDate() { return date; }
        public void setDate(String date) { this.date = date; }

        public BigDecimal getAmount() { return amount; }
        public void setAmount(BigDecimal amount) { this.amount = amount; }
    }
}
