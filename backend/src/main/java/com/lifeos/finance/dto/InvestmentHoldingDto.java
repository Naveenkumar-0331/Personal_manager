package com.lifeos.finance.dto;

import com.lifeos.finance.model.enums.AssetClass;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class InvestmentHoldingDto {
    private String id;
    private String accountId;
    private String accountName;
    private String assetName;
    private String tickerSymbol;
    private AssetClass assetClass;
    private BigDecimal quantity;
    private LocalDate purchaseDate;
    private BigDecimal averageBuyPrice;
    private BigDecimal totalInvested;
    private BigDecimal currentPrice;
    private BigDecimal currentMarketValue;
    private BigDecimal unrealizedGainLoss;
    private BigDecimal gainLossPercentage;
    private LocalDateTime valuationDate;
    private String priceSource;
    private String notes;
}
