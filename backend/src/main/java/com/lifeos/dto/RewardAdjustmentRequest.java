package com.lifeos.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.math.BigDecimal;

public class RewardAdjustmentRequest {

    @NotNull(message = "Amount is required (can be positive or negative)")
    private BigDecimal amount;

    private String currency = "INR";

    @NotBlank(message = "Reason/Description is required")
    private String reason;

    public RewardAdjustmentRequest() {}

    public BigDecimal getAmount() { return amount; }
    public void setAmount(BigDecimal amount) { this.amount = amount; }

    public String getCurrency() { return currency; }
    public void setCurrency(String currency) { this.currency = currency; }

    public String getReason() { return reason; }
    public void setReason(String reason) { this.reason = reason; }
}
