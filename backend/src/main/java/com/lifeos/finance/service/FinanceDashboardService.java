package com.lifeos.finance.service;

import com.lifeos.finance.dto.*;
import com.lifeos.finance.model.enums.FinancialTransactionType;
import com.lifeos.finance.repository.FinancialAccountRepository;
import com.lifeos.finance.repository.FinancialTransactionRepository;
import com.lifeos.finance.repository.InvestmentHoldingRepository;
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
public class FinanceDashboardService {

    private final FinancialAccountRepository accountRepository;
    private final FinancialTransactionRepository transactionRepository;
    private final InvestmentHoldingRepository holdingRepository;
    private final FinancialAccountService accountService;
    private final FinancialTransactionService transactionService;
    private final FinancialBudgetService budgetService;
    private final InvestmentService investmentService;

    @Transactional(readOnly = true)
    public FinanceDashboardSummaryDto getDashboardSummary(String userId, LocalDate startDate, LocalDate endDate) {
        if (startDate == null) {
            startDate = LocalDate.now().withDayOfMonth(1);
        }
        if (endDate == null) {
            endDate = LocalDate.now();
        }

        LocalDateTime startDt = startDate.atStartOfDay();
        LocalDateTime endDt = endDate.atTime(23, 59, 59);

        BigDecimal availableCash = accountRepository.getAvailableCashBalance(userId);
        if (availableCash == null) availableCash = BigDecimal.ZERO;

        BigDecimal totalAssets = accountRepository.getTotalAssets(userId);
        if (totalAssets == null) totalAssets = BigDecimal.ZERO;

        BigDecimal portfolioVal = holdingRepository.getTotalPortfolioValue(userId);
        if (portfolioVal == null) portfolioVal = BigDecimal.ZERO;

        totalAssets = totalAssets.add(portfolioVal);

        BigDecimal totalLiabilities = accountRepository.getTotalLiabilities(userId);
        if (totalLiabilities == null) totalLiabilities = BigDecimal.ZERO;

        BigDecimal netWorth = totalAssets.subtract(totalLiabilities);

        BigDecimal income = transactionRepository.getTotalByTransactionTypeAndDateRange(
                userId, FinancialTransactionType.INCOME, startDt, endDt);
        if (income == null) income = BigDecimal.ZERO;

        BigDecimal expenses = transactionRepository.getTotalByTransactionTypeAndDateRange(
                userId, FinancialTransactionType.EXPENSE, startDt, endDt);
        if (expenses == null) expenses = BigDecimal.ZERO;

        BigDecimal monthlySavings = income.subtract(expenses);

        BigDecimal totalInvested = holdingRepository.getTotalInvestedAmount(userId);
        if (totalInvested == null) totalInvested = BigDecimal.ZERO;

        BigDecimal unrealizedGain = portfolioVal.subtract(totalInvested);

        List<FinancialAccountDto> accounts = accountService.getUserAccounts(userId);
        List<FinancialTransactionDto> transactions = transactionService.getUserTransactions(userId);
        if (transactions.size() > 10) {
            transactions = transactions.subList(0, 10);
        }

        List<FinancialBudgetDto> budgets = budgetService.getUserBudgets(userId);
        List<InvestmentHoldingDto> holdings = investmentService.getUserHoldings(userId);

        BigDecimal budgetPct = BigDecimal.ZERO;
        if (!budgets.isEmpty()) {
            BigDecimal totalLimit = budgets.stream().map(FinancialBudgetDto::getAmountLimit).reduce(BigDecimal.ZERO, BigDecimal::add);
            BigDecimal totalActual = budgets.stream().map(FinancialBudgetDto::getActualSpending).reduce(BigDecimal.ZERO, BigDecimal::add);
            if (totalLimit.compareTo(BigDecimal.ZERO) > 0) {
                budgetPct = totalActual.multiply(new BigDecimal("100")).divide(totalLimit, 2, RoundingMode.HALF_UP);
            }
        }

        return FinanceDashboardSummaryDto.builder()
                .totalAssets(totalAssets)
                .totalLiabilities(totalLiabilities)
                .netWorth(netWorth)
                .availableCashBalance(availableCash)
                .monthlyIncome(income)
                .monthlyExpenses(expenses)
                .monthlySavings(monthlySavings)
                .budgetUtilizationPercentage(budgetPct)
                .investmentPortfolioValue(portfolioVal)
                .investmentTotalInvested(totalInvested)
                .investmentUnrealizedGainLoss(unrealizedGain)
                .topAccounts(accounts)
                .recentTransactions(transactions)
                .activeBudgets(budgets)
                .topHoldings(holdings)
                .build();
    }
}
