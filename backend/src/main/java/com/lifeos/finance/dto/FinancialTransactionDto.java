package com.lifeos.finance.dto;

import com.lifeos.finance.model.enums.FinancialTransactionType;
import com.lifeos.finance.model.enums.ImportSource;
import com.lifeos.finance.model.enums.PaymentMethod;
import com.lifeos.finance.model.enums.ReconciliationStatus;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class FinancialTransactionDto {
    private String id;
    private LocalDateTime transactionDate;
    private String description;
    private BigDecimal amount;
    private String currency;
    private FinancialTransactionType transactionType;
    private String categoryId;
    private String categoryName;
    private String subcategory;
    private PaymentMethod paymentMethod;
    private String sourceAccountId;
    private String sourceAccountName;
    private String destinationAccountId;
    private String destinationAccountName;
    private String providerAppName;
    private String notes;
    private String tags;
    private ImportSource importSource;
    private String externalReferenceId;
    private ReconciliationStatus reconciliationStatus;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
