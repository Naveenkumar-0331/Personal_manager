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
public class HealthLogDto {
    private String id;
    private String logType;
    private LocalDate logDate;
    private String workoutType;
    private Integer durationMinutes;
    private BigDecimal distanceKm;
    private Integer caloriesBurned;
    private Integer waterMl;
    private LocalDateTime sleepStart;
    private LocalDateTime sleepEnd;
    private BigDecimal sleepHours;
    private BigDecimal weightKg;
    private String notes;
}
