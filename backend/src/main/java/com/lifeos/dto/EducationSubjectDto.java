package com.lifeos.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class EducationSubjectDto {
    private String id;
    private String name;
    private String description;
    private String category;
    private BigDecimal progress;
    private String priority;
    private LocalDate targetDate;
}
