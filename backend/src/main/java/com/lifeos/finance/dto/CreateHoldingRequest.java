package com.lifeos.finance.dto;

import com.lifeos.finance.model.enums.AssetClass;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDate;

@Data
public class CreateHoldingRequest {
    @NotBlank(message = "Account ID is required")
    private String accountId;

    @NotBlank(message = "Asset name is required")
    private String assetName;

    private String tickerSymbol;

    @NotNull(message = "Asset class is required")
    private AssetClass assetClass;

    @NotNull(message = "Quantity is required")
    private BigDecimal quantity;

    private LocalDate purchaseDate;

    @NotNull(message = "Average buy price is required")
    private BigDecimal averageBuyPrice;

    private BigDecimal currentPrice;
    private String notes;
}
