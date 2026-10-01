package com.lifeos.dto;

import com.lifeos.model.BucketListStatus;
import com.lifeos.model.Category;
import com.lifeos.model.Priority;
import jakarta.validation.constraints.NotBlank;

import java.math.BigDecimal;
import java.time.LocalDate;

public class BucketListItemRequest {

    @NotBlank(message = "Item name is required")
    private String name;

    private String description;
    private Category category = Category.PERSONAL;
    private String imageUrl;
    private BigDecimal estimatedPrice;
    private String currency = "INR";
    private String productUrl;
    private Priority priority = Priority.MEDIUM;
    private LocalDate targetPurchaseDate;
    private BucketListStatus status = BucketListStatus.WANT;
    private String linkedGoalId;
    private String linkedRewardTargetId;
    private String notes;

    public BucketListItemRequest() {}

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
}
