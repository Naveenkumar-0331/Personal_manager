package com.lifeos.repository;

import com.lifeos.model.HealthLog;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;

@Repository
public interface HealthLogRepository extends JpaRepository<HealthLog, String> {
    List<HealthLog> findTop200ByUserIdOrderByLogDateDescCreatedAtDesc(String userId);
    java.util.Optional<HealthLog> findByIdAndUserId(String id, String userId);
    List<HealthLog> findByUserIdAndLogDateOrderByCreatedAtDesc(String userId, LocalDate logDate);
    List<HealthLog> findByUserIdAndLogTypeAndLogDateBetweenOrderByLogDateAsc(String userId, String logType, LocalDate startDate, LocalDate endDate);
    List<HealthLog> findByUserIdAndLogDateBetweenOrderByLogDateDesc(String userId, LocalDate startDate, LocalDate endDate);
}
