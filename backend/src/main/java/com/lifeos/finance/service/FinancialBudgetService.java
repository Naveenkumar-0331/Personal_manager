package com.lifeos.finance.service;

import com.lifeos.exception.ResourceNotFoundException;
import com.lifeos.finance.dto.CreateBudgetRequest;
import com.lifeos.finance.dto.FinancialBudgetDto;
import com.lifeos.finance.model.FinancialBudget;
import com.lifeos.finance.model.FinancialCategory;
import com.lifeos.finance.model.enums.FinancialTransactionType;
import com.lifeos.finance.repository.FinancialBudgetRepository;
import com.lifeos.finance.repository.FinancialCategoryRepository;
import com.lifeos.finance.repository.FinancialTransactionRepository;
import com.lifeos.model.User;
import com.lifeos.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.LocalDateTime;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class FinancialBudgetService {

    private final FinancialBudgetRepository budgetRepository;
    private final FinancialCategoryRepository categoryRepository;
    private final FinancialTransactionRepository transactionRepository;
    private final UserRepository userRepository;

    @Transactional(readOnly = true)
    public List<FinancialBudgetDto> getUserBudgets(String userId) {
        return budgetRepository.findByUserIdOrderByCreatedAtDesc(userId)
                .stream()
                .map(budget -> mapToDto(userId, budget))
                .collect(Collectors.toList());
    }

    @Transactional
    public FinancialBudgetDto createBudget(String userId, CreateBudgetRequest request) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User", userId));

        FinancialCategory category = null;
        if (request.getCategoryId() != null) {
            category = categoryRepository.findById(request.getCategoryId()).orElse(null);
        }

        LocalDate startDate = request.getStartDate() != null ? request.getStartDate() : LocalDate.now().withDayOfMonth(1);
        LocalDate endDate = request.getEndDate() != null ? request.getEndDate() : startDate.plusMonths(1).minusDays(1);

        FinancialBudget budget = FinancialBudget.builder()
                .user(user)
                .name(request.getName())
                .category(category)
                .amountLimit(request.getAmountLimit())
                .periodType(request.getPeriodType())
                .startDate(startDate)
                .endDate(endDate)
                .build();

        FinancialBudget saved = budgetRepository.save(budget);
        return mapToDto(userId, saved);
    }

    @Transactional
    public void deleteBudget(String userId, String budgetId) {
        FinancialBudget budget = budgetRepository.findById(budgetId)
                .filter(b -> b.getUser().getId().equals(userId))
                .orElseThrow(() -> new ResourceNotFoundException("Budget", budgetId));
        budgetRepository.delete(budget);
    }

    public FinancialBudgetDto mapToDto(String userId, FinancialBudget budget) {
        LocalDate from = budget.getStartDate();
        LocalDate to = budget.getEndDate();
        String period = String.valueOf(budget.getPeriodType());
        if ("MONTHLY".equals(period)) {
            from = LocalDate.now().withDayOfMonth(1);
            to = from.plusMonths(1).minusDays(1);
        } else if ("QUARTERLY".equals(period)) {
            LocalDate now = LocalDate.now();
            from = LocalDate.of(now.getYear(), ((now.getMonthValue() - 1) / 3) * 3 + 1, 1);
            to = from.plusMonths(3).minusDays(1);
        } else if ("YEARLY".equals(period)) {
            from = LocalDate.now().withDayOfYear(1);
            to = from.plusYears(1).minusDays(1);
        }
        LocalDateTime startDt = from.atStartOfDay();
        LocalDateTime endDt = to.atTime(23, 59, 59);

        BigDecimal actualSpending = budget.getCategory() == null
                ? transactionRepository.getTotalByTransactionTypeAndDateRange(
                        userId, FinancialTransactionType.EXPENSE, startDt, endDt)
                : transactionRepository.getCategorySpending(
                        userId, budget.getCategory().getId(), startDt, endDt);
        if (actualSpending == null) {
            actualSpending = BigDecimal.ZERO;
        }

        BigDecimal remaining = budget.getAmountLimit().subtract(actualSpending);
        BigDecimal pct = BigDecimal.ZERO;

        if (budget.getAmountLimit().compareTo(BigDecimal.ZERO) > 0) {
            pct = actualSpending.multiply(new BigDecimal("100"))
                    .divide(budget.getAmountLimit(), 2, RoundingMode.HALF_UP);
        }

        return FinancialBudgetDto.builder()
                .id(budget.getId())
                .name(budget.getName())
                .categoryId(budget.getCategory() != null ? budget.getCategory().getId() : null)
                .categoryName(budget.getCategory() != null ? budget.getCategory().getName() : "Overall Spending")
                .amountLimit(budget.getAmountLimit())
                .actualSpending(actualSpending)
                .remainingBudget(remaining)
                .percentageConsumed(pct)
                .periodType(budget.getPeriodType())
                .startDate(from)
                .endDate(to)
                .build();
    }
}
