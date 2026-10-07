package com.lifeos.repository;

import com.lifeos.model.WellnessGoal;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface WellnessGoalRepository extends JpaRepository<WellnessGoal, String> {
    List<WellnessGoal> findByUserIdOrderByCreatedAtDesc(String userId);
}
