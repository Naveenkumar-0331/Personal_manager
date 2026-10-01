package com.lifeos.dto;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;

public class RewardWalletSummaryDto {
    private BigDecimal totalMonetaryEarned;
    private BigDecimal availableMonetaryBalance;
    private BigDecimal totalMonetaryRedeemed;
    private long totalNonMonetaryEarned;
    private long totalNonMonetaryEnjoyed;
    private String preferredCurrency;
    private List<RewardTargetResponse> activeTargets = new ArrayList<>();
    private List<RewardTransactionResponse> recentTransactions = new ArrayList<>();

    public RewardWalletSummaryDto() {}

    public BigDecimal getTotalMonetaryEarned() { return totalMonetaryEarned; }
    public void setTotalMonetaryEarned(BigDecimal totalMonetaryEarned) { this.totalMonetaryEarned = totalMonetaryEarned; }

    public BigDecimal getAvailableMonetaryBalance() { return availableMonetaryBalance; }
    public void setAvailableMonetaryBalance(BigDecimal availableMonetaryBalance) { this.availableMonetaryBalance = availableMonetaryBalance; }

    public BigDecimal getTotalMonetaryRedeemed() { return totalMonetaryRedeemed; }
    public void setTotalMonetaryRedeemed(BigDecimal totalMonetaryRedeemed) { this.totalMonetaryRedeemed = totalMonetaryRedeemed; }

    public long getTotalNonMonetaryEarned() { return totalNonMonetaryEarned; }
    public void setTotalNonMonetaryEarned(long totalNonMonetaryEarned) { this.totalNonMonetaryEarned = totalNonMonetaryEarned; }

    public long getTotalNonMonetaryEnjoyed() { return totalNonMonetaryEnjoyed; }
    public void setTotalNonMonetaryEnjoyed(long totalNonMonetaryEnjoyed) { this.totalNonMonetaryEnjoyed = totalNonMonetaryEnjoyed; }

    public String getPreferredCurrency() { return preferredCurrency; }
    public void setPreferredCurrency(String preferredCurrency) { this.preferredCurrency = preferredCurrency; }

    public List<RewardTargetResponse> getActiveTargets() { return activeTargets; }
    public void setActiveTargets(List<RewardTargetResponse> activeTargets) { this.activeTargets = activeTargets; }

    public List<RewardTransactionResponse> getRecentTransactions() { return recentTransactions; }
    public void setRecentTransactions(List<RewardTransactionResponse> recentTransactions) { this.recentTransactions = recentTransactions; }
}
