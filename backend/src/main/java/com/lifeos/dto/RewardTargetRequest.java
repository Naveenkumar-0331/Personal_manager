package com.lifeos.dto;

import com.lifeos.model.RewardTargetStatus;
import com.lifeos.model.RewardTargetType;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.math.BigDecimal;

public class RewardTargetRequest {

    @NotBlank(message = "Title is required")
    private String title;

    @NotNull(message = "Target type is required")
    private RewardTargetType targetType;

    @NotNull(message = "Target amount is required")
    @DecimalMin(value = "0.01", message = "Target amount must be greater than 0")
    private BigDecimal targetAmount;

    private BigDecimal currentAmount;
    private RewardTargetStatus status = RewardTargetStatus.IN_PROGRESS;

    public RewardTargetRequest() {}

    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }

    public RewardTargetType getTargetType() { return targetType; }
    public void setTargetType(RewardTargetType targetType) { this.targetType = targetType; }

    public BigDecimal getTargetAmount() { return targetAmount; }
    public void setTargetAmount(BigDecimal targetAmount) { this.targetAmount = targetAmount; }

    public BigDecimal getCurrentAmount() { return currentAmount; }
    public void setCurrentAmount(BigDecimal currentAmount) { this.currentAmount = currentAmount; }

    public RewardTargetStatus getStatus() { return status; }
    public void setStatus(RewardTargetStatus status) { this.status = status; }
}
