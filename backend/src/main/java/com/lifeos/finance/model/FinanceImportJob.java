package com.lifeos.finance.model;

import com.lifeos.model.User;
import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

@Entity
@Table(name = "finance_import_jobs")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class FinanceImportJob {

    @Id
    private String id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @Column(name = "file_name", nullable = false)
    private String fileName;

    @Column(name = "provider_format", nullable = false)
    private String providerFormat;

    @Column(name = "total_parsed", nullable = false)
    private int totalParsed;

    @Column(name = "total_imported", nullable = false)
    private int totalImported;

    @Column(name = "total_flagged_duplicates", nullable = false)
    private int totalFlaggedDuplicates;

    @Column(nullable = false)
    private String status;

    @Column(name = "created_at", nullable = false)
    private LocalDateTime createdAt;

    @PrePersist
    protected void onCreate() {
        if (id == null) {
            id = java.util.UUID.randomUUID().toString();
        }
        createdAt = LocalDateTime.now();
    }
}
