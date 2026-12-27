package com.lifeos.finance.dto;

import com.lifeos.finance.model.enums.BudgetPeriod;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDate;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class FinancialBudgetDto {
    private String id;
    private String name;
    private String categoryId;
    private String categoryName;
    private BigDecimal amountLimit;
    private BigDecimal actualSpending;
    private BigDecimal remainingBudget;
    private BigDecimal percentageConsumed;
    private BudgetPeriod periodType;
    private LocalDate startDate;
    private LocalDate endDate;
}
