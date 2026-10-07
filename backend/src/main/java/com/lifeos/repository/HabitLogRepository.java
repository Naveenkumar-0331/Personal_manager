package com.lifeos.repository;

import com.lifeos.model.HabitLog;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Repository
public interface HabitLogRepository extends JpaRepository<HabitLog, String> {
    List<HabitLog> findByUserIdAndLogDate(String userId, LocalDate logDate);
    List<HabitLog> findByHabitIdOrderByLogDateDesc(String habitId);
    Optional<HabitLog> findByHabitIdAndLogDate(String habitId, LocalDate logDate);
    List<HabitLog> findByUserIdAndLogDateBetweenOrderByLogDateAsc(String userId, LocalDate startDate, LocalDate endDate);
}
