package com.lifeos.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
public class CreateHealthLogRequest {
    @NotBlank(message = "Log type is required")
    private String logType; // EXERCISE, WATER, SLEEP, WEIGHT

    private LocalDate logDate = LocalDate.now();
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
