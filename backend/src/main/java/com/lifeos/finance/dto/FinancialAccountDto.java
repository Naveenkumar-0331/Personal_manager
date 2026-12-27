package com.lifeos.finance.dto;

import com.lifeos.finance.model.enums.AccountStatus;
import com.lifeos.finance.model.enums.AccountType;
import com.lifeos.finance.model.enums.BalanceSource;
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
public class FinancialAccountDto {
    private String id;
    private String name;
    private String institution;
    private AccountType accountType;
    private String currency;
    private BigDecimal openingBalance;
    private BigDecimal currentBalance;
    private String maskedAccountNumber;
    private AccountStatus accountStatus;
    private BalanceSource balanceSource;
    private String notes;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    private LocalDateTime lastSyncedAt;
}
