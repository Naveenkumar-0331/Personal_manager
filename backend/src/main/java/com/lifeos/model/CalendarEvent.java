package com.lifeos.model;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDate;
import java.time.LocalTime;

@Entity
@Table(name = "calendar_events")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CalendarEvent {

    @Id
    private String id;

    @Column(name = "user_id", nullable = false)
    private String userId;

    @Column(nullable = false)
    private String title;

    @Column(name = "event_date", nullable = false)
    private LocalDate date;

    @Column(name = "event_time")
    private LocalTime time;

    @Column(name = "event_type", nullable = false, length = 20)
    private String type;

    @Column(columnDefinition = "TEXT")
    private String notes;

    @Column(name = "repeats_yearly", nullable = false)
    private boolean repeatsYearly;

    @PrePersist
    protected void onCreate() {
        if (id == null) id = java.util.UUID.randomUUID().toString();
    }
}
