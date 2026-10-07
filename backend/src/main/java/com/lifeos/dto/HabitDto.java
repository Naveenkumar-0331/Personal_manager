package com.lifeos.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class HabitDto {
    private String id;
    private String name;
    private String description;
    private String icon;
    private String category;
    private String frequency;
    private LocalDate startDate;
    private int targetPerPeriod;
    private String status;
    private int currentStreak;
    private int bestStreak;
    private double completionRate;
    private boolean completedToday;
    private List<HabitLogDto> recentLogs;
}
