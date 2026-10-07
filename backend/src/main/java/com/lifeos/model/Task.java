package com.lifeos.model;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "tasks")
public class Task {
    @Id
    private String id;

    @Column(name = "user_id", nullable = false)
    private String userId;

    @Column(nullable = false)
    private String title;

    @Column(columnDefinition = "TEXT")
    private String description;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private Category category = Category.PERSONAL;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private Priority priority = Priority.MEDIUM;

    @Column(name = "due_date")
    private LocalDate dueDate;

    @Column(name = "start_date")
    private LocalDate startDate;

    @Column(name = "scheduled_time")
    private LocalTime scheduledTime;

    @Column(name = "estimated_duration_minutes")
    private Integer estimatedDurationMinutes;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private TaskStatus status = TaskStatus.TO_DO;

    @Enumerated(EnumType.STRING)
    @Column(name = "recurring_rule", nullable = false)
    private RecurringRule recurringRule = RecurringRule.NONE;

    @Enumerated(EnumType.STRING)
    @Column(name = "recurring_from")
    private RecurringFrom recurringFrom = RecurringFrom.SCHEDULED_DATE;

    @Column(name = "linked_goal_id")
    private String linkedGoalId;

    @Column(name = "parent_task_id")
    private String parentTaskId;

    @Column(name = "project_id")
    private String projectId;

    @Column(name = "reward_issued", nullable = false)
    private Boolean rewardIssued = false;

    @Column(name = "monetary_reward_amount", precision = 19, scale = 2)
    private BigDecimal monetaryRewardAmount;

    @Column(name = "monetary_reward_currency")
    private String monetaryRewardCurrency = "INR";

    @Column(name = "monetary_reward_note", columnDefinition = "TEXT")
    private String monetaryRewardNote;

    @Column(name = "non_monetary_reward_name")
    private String nonMonetaryRewardName;

    @Column(name = "non_monetary_reward_description", columnDefinition = "TEXT")
    private String nonMonetaryRewardDescription;

    @Column(name = "non_monetary_reward_value", precision = 19, scale = 2)
    private BigDecimal nonMonetaryRewardValue;

    @Column(name = "non_monetary_reward_emoji")
    private String nonMonetaryRewardEmoji;

    private String tags;

    @OneToMany(mappedBy = "task", cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.LAZY)
    private List<Subtask> subtasks = new ArrayList<>();

    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @Column(name = "updated_at", nullable = false)
    private LocalDateTime updatedAt;

    @Column(name = "completed_at")
    private LocalDateTime completedAt;

    public Task() {}

    @PrePersist
    protected void onCreate() {
        if (createdAt == null) createdAt = LocalDateTime.now();
        if (updatedAt == null) updatedAt = LocalDateTime.now();
    }

    @PreUpdate
    protected void onUpdate() {
        updatedAt = LocalDateTime.now();
    }

    // Getters and Setters
    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getUserId() { return userId; }
    public void setUserId(String userId) { this.userId = userId; }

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

    public String getParentTaskId() { return parentTaskId; }
    public void setParentTaskId(String parentTaskId) { this.parentTaskId = parentTaskId; }

    public String getProjectId() { return projectId; }
    public void setProjectId(String projectId) { this.projectId = projectId; }

    public Boolean getRewardIssued() { return rewardIssued; }
    public void setRewardIssued(Boolean rewardIssued) { this.rewardIssued = rewardIssued; }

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

    public List<Subtask> getSubtasks() { return subtasks; }
    public void setSubtasks(List<Subtask> subtasks) { this.subtasks = subtasks; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }

    public LocalDateTime getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }

    public LocalDateTime getCompletedAt() { return completedAt; }
    public void setCompletedAt(LocalDateTime completedAt) { this.completedAt = completedAt; }
}
