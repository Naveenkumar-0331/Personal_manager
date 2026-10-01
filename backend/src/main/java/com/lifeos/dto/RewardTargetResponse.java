package com.lifeos.dto;

import com.lifeos.model.RewardTargetStatus;
import com.lifeos.model.RewardTargetType;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public class RewardTargetResponse {
    private String id;
    private String userId;
    private String title;
    private RewardTargetType targetType;
    private BigDecimal targetAmount;
    private BigDecimal currentAmount;
    private RewardTargetStatus status;
    private Double progressPercentage;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    public RewardTargetResponse() {}

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getUserId() { return userId; }
    public void setUserId(String userId) { this.userId = userId; }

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

    public Double getProgressPercentage() { return progressPercentage; }
    public void setProgressPercentage(Double progressPercentage) { this.progressPercentage = progressPercentage; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }

    public LocalDateTime getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }
}
