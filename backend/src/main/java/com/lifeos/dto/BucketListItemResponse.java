package com.lifeos.dto;

import com.lifeos.model.BucketListStatus;
import com.lifeos.model.Category;
import com.lifeos.model.Priority;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

public class BucketListItemResponse {
    private String id;
    private String userId;
    private String name;
    private String description;
    private Category category;
    private String imageUrl;
    private BigDecimal estimatedPrice;
    private String currency;
    private String productUrl;
    private Priority priority;
    private LocalDate dateAdded;
    private LocalDate targetPurchaseDate;
    private BucketListStatus status;
    private String linkedGoalId;
    private String linkedRewardTargetId;
    private String notes;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    public BucketListItemResponse() {}

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getUserId() { return userId; }
    public void setUserId(String userId) { this.userId = userId; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public Category getCategory() { return category; }
    public void setCategory(Category category) { this.category = category; }

    public String getImageUrl() { return imageUrl; }
    public void setImageUrl(String imageUrl) { this.imageUrl = imageUrl; }

    public BigDecimal getEstimatedPrice() { return estimatedPrice; }
    public void setEstimatedPrice(BigDecimal estimatedPrice) { this.estimatedPrice = estimatedPrice; }

    public String getCurrency() { return currency; }
    public void setCurrency(String currency) { this.currency = currency; }

    public String getProductUrl() { return productUrl; }
    public void setProductUrl(String productUrl) { this.productUrl = productUrl; }

    public Priority getPriority() { return priority; }
    public void setPriority(Priority priority) { this.priority = priority; }

    public LocalDate getDateAdded() { return dateAdded; }
    public void setDateAdded(LocalDate dateAdded) { this.dateAdded = dateAdded; }

    public LocalDate getTargetPurchaseDate() { return targetPurchaseDate; }
    public void setTargetPurchaseDate(LocalDate targetPurchaseDate) { this.targetPurchaseDate = targetPurchaseDate; }

    public BucketListStatus getStatus() { return status; }
    public void setStatus(BucketListStatus status) { this.status = status; }

    public String getLinkedGoalId() { return linkedGoalId; }
    public void setLinkedGoalId(String linkedGoalId) { this.linkedGoalId = linkedGoalId; }

    public String getLinkedRewardTargetId() { return linkedRewardTargetId; }
    public void setLinkedRewardTargetId(String linkedRewardTargetId) { this.linkedRewardTargetId = linkedRewardTargetId; }

    public String getNotes() { return notes; }
    public void setNotes(String notes) { this.notes = notes; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }

    public LocalDateTime getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }
}
