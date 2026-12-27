package com.lifeos.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class StudySessionDto {
    private String id;
    private String subjectId;
    private String subjectName;
    private String courseId;
    private LocalDateTime startTime;
    private LocalDateTime endTime;
    private int durationMinutes;
    private String studyType;
    private String notes;
}
