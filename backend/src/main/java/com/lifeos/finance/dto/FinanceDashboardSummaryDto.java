package com.lifeos.finance.dto;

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
public class FinanceDashboardSummaryDto {
    private BigDecimal totalAssets;
    private BigDecimal totalLiabilities;
    private BigDecimal netWorth;
    private BigDecimal availableCashBalance;
    private BigDecimal monthlyIncome;
    private BigDecimal monthlyExpenses;
    private BigDecimal monthlySavings;
    private BigDecimal budgetUtilizationPercentage;
    private BigDecimal investmentPortfolioValue;
    private BigDecimal investmentTotalInvested;
    private BigDecimal investmentUnrealizedGainLoss;

    private List<FinancialAccountDto> topAccounts;
    private List<FinancialTransactionDto> recentTransactions;
    private List<FinancialBudgetDto> activeBudgets;
    private List<InvestmentHoldingDto> topHoldings;
}
