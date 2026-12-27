package com.lifeos.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

import java.time.LocalDate;

@Data
public class CreateProjectRequest {
    @NotBlank(message = "Project name is required")
    private String name;

    private String description;
    private String category = "PERSONAL";
    private LocalDate startDate = LocalDate.now();
    private LocalDate deadline;
    private String priority = "MEDIUM";
    private String status = "ACTIVE";
    private String linkedGoalId;
}
