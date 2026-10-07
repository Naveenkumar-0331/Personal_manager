package com.lifeos.model;

import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "health_logs")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class HealthLog {

    @Id
    private String id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @Column(name = "log_type", nullable = false, length = 30)
    private String logType; // EXERCISE, WATER, SLEEP, WEIGHT

    @Column(name = "log_date", nullable = false)
    private LocalDate logDate;

    @Column(name = "workout_type", length = 50)
    private String workoutType;

    @Column(name = "duration_minutes")
    private Integer durationMinutes;

    @Column(name = "distance_km", precision = 10, scale = 2)
    private BigDecimal distanceKm;

    @Column(name = "calories_burned")
    private Integer caloriesBurned;

    @Column(name = "water_ml")
    private Integer waterMl;

    @Column(name = "sleep_start")
    private LocalDateTime sleepStart;

    @Column(name = "sleep_end")
    private LocalDateTime sleepEnd;

    @Column(name = "sleep_hours", precision = 4, scale = 2)
    private BigDecimal sleepHours;

    @Column(name = "weight_kg", precision = 5, scale = 2)
    private BigDecimal weightKg;

    @Column(columnDefinition = "TEXT")
    private String notes;

    @Column(name = "created_at", nullable = false)
    private LocalDateTime createdAt;

    @PrePersist
    protected void onCreate() {
        if (id == null) id = java.util.UUID.randomUUID().toString();
        createdAt = LocalDateTime.now();
    }
}
