package com.lifeos.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

import java.time.LocalDate;

@Data
public class CreateHabitRequest {
    @NotBlank(message = "Habit name is required")
    private String name;

    private String description;
    private String icon = "flame";
    private String category = "PERSONAL";
    private String frequency = "DAILY";
    private LocalDate startDate = LocalDate.now();
    private int targetPerPeriod = 1;
}
