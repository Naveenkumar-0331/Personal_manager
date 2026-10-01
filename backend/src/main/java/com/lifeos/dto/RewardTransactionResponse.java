package com.lifeos.dto;

import com.lifeos.model.TransactionStatus;
import com.lifeos.model.TransactionType;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public class RewardTransactionResponse {
    private String id;
    private String userId;
    private BigDecimal amount;
    private String currency;
    private TransactionType transactionType;
    private String sourceTaskId;
    private String nonMonetaryRewardName;
    private String nonMonetaryRewardEmoji;
    private String description;
    private TransactionStatus status;
    private String referenceTransactionId;
    private LocalDateTime createdAt;

    public RewardTransactionResponse() {}

    // Getters and Setters
    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getUserId() { return userId; }
    public void setUserId(String userId) { this.userId = userId; }

    public BigDecimal getAmount() { return amount; }
    public void setAmount(BigDecimal amount) { this.amount = amount; }

    public String getCurrency() { return currency; }
    public void setCurrency(String currency) { this.currency = currency; }

    public TransactionType getTransactionType() { return transactionType; }
    public void setTransactionType(TransactionType transactionType) { this.transactionType = transactionType; }

    public String getSourceTaskId() { return sourceTaskId; }
    public void setSourceTaskId(String sourceTaskId) { this.sourceTaskId = sourceTaskId; }

    public String getNonMonetaryRewardName() { return nonMonetaryRewardName; }
    public void setNonMonetaryRewardName(String nonMonetaryRewardName) { this.nonMonetaryRewardName = nonMonetaryRewardName; }

    public String getNonMonetaryRewardEmoji() { return nonMonetaryRewardEmoji; }
    public void setNonMonetaryRewardEmoji(String nonMonetaryRewardEmoji) { this.nonMonetaryRewardEmoji = nonMonetaryRewardEmoji; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public TransactionStatus getStatus() { return status; }
    public void setStatus(TransactionStatus status) { this.status = status; }

    public String getReferenceTransactionId() { return referenceTransactionId; }
    public void setReferenceTransactionId(String referenceTransactionId) { this.referenceTransactionId = referenceTransactionId; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
}
