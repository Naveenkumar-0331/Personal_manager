package com.lifeos.finance.model;

import com.lifeos.finance.model.enums.AssetClass;
import com.lifeos.model.User;
import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "investment_holdings")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class InvestmentHolding {

    @Id
    private String id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "account_id", nullable = false)
    private FinancialAccount account;

    @Column(name = "asset_name", nullable = false)
    private String assetName;

    @Column(name = "ticker_symbol", length = 50)
    private String tickerSymbol;

    @Enumerated(EnumType.STRING)
    @Column(name = "asset_class", nullable = false)
    private AssetClass assetClass;

    @Column(nullable = false, precision = 19, scale = 6)
    private BigDecimal quantity;

    @Column(name = "purchase_date", nullable = false)
    private LocalDate purchaseDate;

    @Column(name = "average_buy_price", nullable = false, precision = 19, scale = 4)
    private BigDecimal averageBuyPrice;

    @Column(name = "total_invested", nullable = false, precision = 19, scale = 4)
    private BigDecimal totalInvested;

    @Column(name = "current_price", nullable = false, precision = 19, scale = 4)
    private BigDecimal currentPrice;

    @Column(name = "valuation_date", nullable = false)
    private LocalDateTime valuationDate;

    @Column(name = "price_source", nullable = false, length = 50)
    private String priceSource;

    @Column(columnDefinition = "TEXT")
    private String notes;

    @Column(name = "created_at", nullable = false)
    private LocalDateTime createdAt;

    @Column(name = "updated_at", nullable = false)
    private LocalDateTime updatedAt;

    @PrePersist
    protected void onCreate() {
        if (id == null) {
            id = java.util.UUID.randomUUID().toString();
        }
        if (quantity == null) {
            quantity = BigDecimal.ZERO;
        }
        if (averageBuyPrice == null) {
            averageBuyPrice = BigDecimal.ZERO;
        }
        if (totalInvested == null) {
            totalInvested = BigDecimal.ZERO;
        }
        if (currentPrice == null) {
            currentPrice = averageBuyPrice;
        }
        if (valuationDate == null) {
            valuationDate = LocalDateTime.now();
        }
        if (priceSource == null) {
            priceSource = "MANUAL";
        }
        createdAt = LocalDateTime.now();
        updatedAt = LocalDateTime.now();
    }

    @PreUpdate
    protected void onUpdate() {
        updatedAt = LocalDateTime.now();
    }
}
