package com.lifeos.repository;

import com.lifeos.model.Habit;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface HabitRepository extends JpaRepository<Habit, String> {
    List<Habit> findByUserIdOrderByCreatedAtDesc(String userId);
    List<Habit> findByUserIdAndStatusOrderByCreatedAtDesc(String userId, String status);
    Optional<Habit> findByIdAndUserId(String id, String userId);
}
