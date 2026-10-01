package com.lifeos.dto;

import java.time.LocalDate;

public class GoalMilestoneDto {
    private String id;
    private String title;
    private Boolean completed;
    private LocalDate targetDate;

    public GoalMilestoneDto() {}

    public GoalMilestoneDto(String id, String title, Boolean completed, LocalDate targetDate) {
        this.id = id;
        this.title = title;
        this.completed = completed;
        this.targetDate = targetDate;
    }

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }

    public Boolean getCompleted() { return completed; }
    public void setCompleted(Boolean completed) { this.completed = completed; }

    public LocalDate getTargetDate() { return targetDate; }
    public void setTargetDate(LocalDate targetDate) { this.targetDate = targetDate; }
}
