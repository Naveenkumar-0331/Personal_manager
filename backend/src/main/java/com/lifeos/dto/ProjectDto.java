package com.lifeos.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ProjectDto {
    private String id;
    private String name;
    private String description;
    private String category;
    private LocalDate startDate;
    private LocalDate deadline;
    private String priority;
    private String status;
    private String linkedGoalId;
    private int totalTasks;
    private int completedTasks;
    private double progressPercentage;
}
