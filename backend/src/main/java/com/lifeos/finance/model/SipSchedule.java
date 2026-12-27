package com.lifeos.finance.model;

import com.lifeos.finance.model.enums.SipStatus;
import com.lifeos.model.User;
import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "sip_schedules")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class SipSchedule {

    @Id
    private String id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "holding_id")
    private InvestmentHolding holding;

    @Column(name = "fund_name", nullable = false)
    private String fundName;

    @Column(name = "sip_amount", nullable = false, precision = 19, scale = 4)
    private BigDecimal sipAmount;

    @Column(nullable = false, length = 30)
    private String frequency; // MONTHLY, QUARTERLY, WEEKLY

    @Column(name = "due_day_of_month", nullable = false)
    private int dueDayOfMonth;

    @Column(name = "next_execution_date", nullable = false)
    private LocalDate nextExecutionDate;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "source_account_id")
    private FinancialAccount sourceAccount;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private SipStatus status;

    @Column(name = "created_at", nullable = false)
    private LocalDateTime createdAt;

    @Column(name = "updated_at", nullable = false)
    private LocalDateTime updatedAt;

    @PrePersist
    protected void onCreate() {
        if (id == null) {
            id = java.util.UUID.randomUUID().toString();
        }
        if (frequency == null) {
            frequency = "MONTHLY";
        }
        if (dueDayOfMonth == 0) {
            dueDayOfMonth = 1;
        }
        if (status == null) {
            status = SipStatus.ACTIVE;
        }
        createdAt = LocalDateTime.now();
        updatedAt = LocalDateTime.now();
    }

    @PreUpdate
    protected void onUpdate() {
        updatedAt = LocalDateTime.now();
    }
}
