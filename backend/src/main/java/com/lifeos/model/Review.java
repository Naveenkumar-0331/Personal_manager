package com.lifeos.model;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "reviews", uniqueConstraints = {
        @UniqueConstraint(columnNames = {"user_id", "review_type", "review_date"})
})
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Review {

    @Id
    private String id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @Column(name = "review_type", nullable = false, length = 20)
    private String reviewType; // DAILY, WEEKLY

    @Column(name = "review_date", nullable = false)
    private LocalDate reviewDate;

    @Column(name = "went_well", columnDefinition = "TEXT")
    private String wentWell;

    @Column(name = "didnt_go_well", columnDefinition = "TEXT")
    private String didntGoWell;

    @Column(name = "to_improve", columnDefinition = "TEXT")
    private String toImprove;

    @Column(name = "next_priorities", columnDefinition = "TEXT")
    private String nextPriorities;

    @Column(name = "productivity_score")
    private Integer productivityScore;

    @Column(name = "created_at", nullable = false)
    private LocalDateTime createdAt;

    @PrePersist
    protected void onCreate() {
        if (id == null) id = java.util.UUID.randomUUID().toString();
        createdAt = LocalDateTime.now();
    }
}
