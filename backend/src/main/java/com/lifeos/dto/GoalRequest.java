package com.lifeos.dto;

import com.lifeos.model.*;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

public class GoalRequest {

    @NotBlank(message = "Goal title is required")
    private String title;

    private String description;
    private String motivation;

    @NotNull(message = "Goal horizon is required")
    private GoalHorizon horizon = GoalHorizon.MONTHLY;

    @NotNull(message = "Goal type is required")
    private GoalType goalType = GoalType.TASK_BASED;

    @NotNull(message = "Start date is required")
    private LocalDate startDate = LocalDate.now();

    private LocalDate targetDate;
    private GoalStatus status = GoalStatus.IN_PROGRESS;
    private BigDecimal targetValue;
    private BigDecimal currentValue;
    private String unit;
    private Category category;
    private String icon;
    private List<GoalMilestoneDto> milestones = new ArrayList<>();

    public GoalRequest() {}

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

    public List<GoalMilestoneDto> getMilestones() { return milestones; }
    public void setMilestones(List<GoalMilestoneDto> milestones) { this.milestones = milestones; }
}
