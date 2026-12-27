package com.lifeos.finance.dto;

import com.lifeos.finance.model.enums.BudgetPeriod;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDate;

@Data
public class CreateBudgetRequest {
    @NotBlank(message = "Budget name is required")
    private String name;

    private String categoryId;

    @NotNull(message = "Amount limit is required")
    private BigDecimal amountLimit;

    private BudgetPeriod periodType = BudgetPeriod.MONTHLY;
    private LocalDate startDate;
    private LocalDate endDate;
}
