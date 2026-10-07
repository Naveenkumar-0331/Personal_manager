package com.lifeos.finance.dto;

import com.lifeos.finance.model.enums.FinancialTransactionType;
import com.lifeos.finance.model.enums.PaymentMethod;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
public class CreateTransactionRequest {
    private LocalDateTime transactionDate;

    @NotBlank(message = "Description is required")
    private String description;

    @NotNull(message = "Amount is required")
    private BigDecimal amount;

    private String currency = "INR";

    @NotNull(message = "Transaction type is required")
    private FinancialTransactionType transactionType;

    private String categoryId;
    private String subcategory;

    @NotNull(message = "Payment method is required")
    private PaymentMethod paymentMethod;

    private String sourceAccountId;
    private String destinationAccountId;
    private String providerAppName;
    private String notes;
    private String tags;
    private String externalReferenceId;
}
