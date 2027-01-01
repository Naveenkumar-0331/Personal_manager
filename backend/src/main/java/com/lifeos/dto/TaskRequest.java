package com.lifeos.dto;

import com.lifeos.model.*;
import jakarta.validation.constraints.NotBlank;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.ArrayList;
import java.util.List;

public class TaskRequest {

    @NotBlank(message = "Task title is required")
    private String title;

    private String description;
    private Category category = Category.PERSONAL;
    private Priority priority = Priority.MEDIUM;
    private LocalDate dueDate;
    private LocalDate startDate;
    private LocalTime scheduledTime;
    private Integer estimatedDurationMinutes;
    private TaskStatus status = TaskStatus.TO_DO;
    private RecurringRule recurringRule = RecurringRule.NONE;
    private RecurringFrom recurringFrom = RecurringFrom.SCHEDULED_DATE;
    private String linkedGoalId;
    private String projectId;
    private BigDecimal monetaryRewardAmount;
    private String monetaryRewardCurrency = "INR";
    private String monetaryRewardNote;
    private String nonMonetaryRewardName;
    private String nonMonetaryRewardDescription;
    private BigDecimal nonMonetaryRewardValue;
    private String nonMonetaryRewardEmoji;
    private String tags;
    private List<SubtaskDto> subtasks = new ArrayList<>();

    public TaskRequest() {}

    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public Category getCategory() { return category; }
    public void setCategory(Category category) { this.category = category; }

    public Priority getPriority() { return priority; }
    public void setPriority(Priority priority) { this.priority = priority; }

    public LocalDate getDueDate() { return dueDate; }
    public void setDueDate(LocalDate dueDate) { this.dueDate = dueDate; }

    public LocalDate getStartDate() { return startDate; }
    public void setStartDate(LocalDate startDate) { this.startDate = startDate; }

    public LocalTime getScheduledTime() { return scheduledTime; }
    public void setScheduledTime(LocalTime scheduledTime) { this.scheduledTime = scheduledTime; }

    public Integer getEstimatedDurationMinutes() { return estimatedDurationMinutes; }
    public void setEstimatedDurationMinutes(Integer estimatedDurationMinutes) { this.estimatedDurationMinutes = estimatedDurationMinutes; }

    public TaskStatus getStatus() { return status; }
    public void setStatus(TaskStatus status) { this.status = status; }

    public RecurringRule getRecurringRule() { return recurringRule; }
    public void setRecurringRule(RecurringRule recurringRule) { this.recurringRule = recurringRule; }

    public RecurringFrom getRecurringFrom() { return recurringFrom; }
    public void setRecurringFrom(RecurringFrom recurringFrom) { this.recurringFrom = recurringFrom; }

    public String getLinkedGoalId() { return linkedGoalId; }
    public void setLinkedGoalId(String linkedGoalId) { this.linkedGoalId = linkedGoalId; }

    public BigDecimal getMonetaryRewardAmount() { return monetaryRewardAmount; }
    public void setMonetaryRewardAmount(BigDecimal monetaryRewardAmount) { this.monetaryRewardAmount = monetaryRewardAmount; }

    public String getMonetaryRewardCurrency() { return monetaryRewardCurrency; }
    public void setMonetaryRewardCurrency(String monetaryRewardCurrency) { this.monetaryRewardCurrency = monetaryRewardCurrency; }

    public String getMonetaryRewardNote() { return monetaryRewardNote; }
    public void setMonetaryRewardNote(String monetaryRewardNote) { this.monetaryRewardNote = monetaryRewardNote; }

    public String getNonMonetaryRewardName() { return nonMonetaryRewardName; }
    public void setNonMonetaryRewardName(String nonMonetaryRewardName) { this.nonMonetaryRewardName = nonMonetaryRewardName; }

    public String getNonMonetaryRewardDescription() { return nonMonetaryRewardDescription; }
    public void setNonMonetaryRewardDescription(String nonMonetaryRewardDescription) { this.nonMonetaryRewardDescription = nonMonetaryRewardDescription; }

    public BigDecimal getNonMonetaryRewardValue() { return nonMonetaryRewardValue; }
    public void setNonMonetaryRewardValue(BigDecimal nonMonetaryRewardValue) { this.nonMonetaryRewardValue = nonMonetaryRewardValue; }

    public String getNonMonetaryRewardEmoji() { return nonMonetaryRewardEmoji; }
    public void setNonMonetaryRewardEmoji(String nonMonetaryRewardEmoji) { this.nonMonetaryRewardEmoji = nonMonetaryRewardEmoji; }

    public String getTags() { return tags; }
    public void setTags(String tags) { this.tags = tags; }

    public List<SubtaskDto> getSubtasks() { return subtasks; }
    public void setSubtasks(List<SubtaskDto> subtasks) { this.subtasks = subtasks; }

    public String getProjectId() { return projectId; }
    public void setProjectId(String projectId) { this.projectId = projectId; }
}
