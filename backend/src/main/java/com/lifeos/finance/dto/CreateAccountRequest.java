package com.lifeos.finance.dto;

import com.lifeos.finance.model.enums.AccountType;
import com.lifeos.finance.model.enums.BalanceSource;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.math.BigDecimal;

@Data
public class CreateAccountRequest {
    @NotBlank(message = "Account name is required")
    private String name;

    @NotBlank(message = "Institution is required")
    private String institution;

    @NotNull(message = "Account type is required")
    private AccountType accountType;

    private String currency = "INR";

    @NotNull(message = "Opening balance is required")
    private BigDecimal openingBalance;

    private String accountNumber;
    private BalanceSource balanceSource = BalanceSource.MANUAL;
    private String notes;
}
