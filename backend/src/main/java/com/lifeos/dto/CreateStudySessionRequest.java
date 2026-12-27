package com.lifeos.dto;

import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.time.LocalDateTime;

@Data
public class CreateStudySessionRequest {
    private String subjectId;
    private String courseId;

    @NotNull(message = "Start time is required")
    private LocalDateTime startTime;

    private LocalDateTime endTime;
    private Integer durationMinutes;
    private String studyType = "THEORY"; // THEORY, CODING, PROBLEM_SOLVING, REVISION, MOCK_TEST
    private String notes;
}
