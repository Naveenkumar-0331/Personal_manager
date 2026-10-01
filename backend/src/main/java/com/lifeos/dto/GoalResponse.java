package com.lifeos.dto;

import com.lifeos.model.*;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

public class GoalResponse {
    private String id;
    private String userId;
    private String title;
    private String description;
    private String motivation;
    private GoalHorizon horizon;
    private GoalType goalType;
    private LocalDate startDate;
    private LocalDate targetDate;
    private GoalStatus status;
    private BigDecimal targetValue;
    private BigDecimal currentValue;
    private String unit;
    private Category category;
    private String icon;
    private Double calculatedProgress; // percentage 0 - 100
    private String progressExplanation;
    private List<GoalMilestoneDto> milestones = new ArrayList<>();
    private List<TaskResponse> linkedTasks = new ArrayList<>();
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    public GoalResponse() {}

    // Getters and Setters
    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getUserId() { return userId; }
    public void setUserId(String userId) { this.userId = userId; }

    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public String getMotivation() { return motivation; }
    public void setMotivation(String motivation) { this.motivation = motivation; }

    public GoalHorizon getHorizon() { return horizon; }
    public void setHorizon(GoalHorizon horizon) { this.horizon = horizon; }

    public GoalType getGoalType() { return goalType; }
    public void setGoalType(GoalType goalType) { this.goalType = goalType; }

    public LocalDate getStartDate() { return startDate; }
    public void setStartDate(LocalDate startDate) { this.startDate = startDate; }

    public LocalDate getTargetDate() { return targetDate; }
    public void setTargetDate(LocalDate targetDate) { this.targetDate = targetDate; }

    public GoalStatus getStatus() { return status; }
    public void setStatus(GoalStatus status) { this.status = status; }

    public BigDecimal getTargetValue() { return targetValue; }
    public void setTargetValue(BigDecimal targetValue) { this.targetValue = targetValue; }

    public BigDecimal getCurrentValue() { return currentValue; }
    public void setCurrentValue(BigDecimal currentValue) { this.currentValue = currentValue; }

    public String getUnit() { return unit; }
    public void setUnit(String unit) { this.unit = unit; }

    public Category getCategory() { return category; }
    public void setCategory(Category category) { this.category = category; }

    public String getIcon() { return icon; }
    public void setIcon(String icon) { this.icon = icon; }

    public Double getCalculatedProgress() { return calculatedProgress; }
    public void setCalculatedProgress(Double calculatedProgress) { this.calculatedProgress = calculatedProgress; }

    public String getProgressExplanation() { return progressExplanation; }
    public void setProgressExplanation(String progressExplanation) { this.progressExplanation = progressExplanation; }

    public List<GoalMilestoneDto> getMilestones() { return milestones; }
    public void setMilestones(List<GoalMilestoneDto> milestones) { this.milestones = milestones; }

    public List<TaskResponse> getLinkedTasks() { return linkedTasks; }
    public void setLinkedTasks(List<TaskResponse> linkedTasks) { this.linkedTasks = linkedTasks; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }

    public LocalDateTime getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }
}
