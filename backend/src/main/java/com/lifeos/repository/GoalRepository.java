package com.lifeos.repository;

import com.lifeos.model.Goal;
import com.lifeos.model.GoalHorizon;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface GoalRepository extends JpaRepository<Goal, String> {
    List<Goal> findByUserId(String userId);

    List<Goal> findByUserIdAndHorizon(String userId, GoalHorizon horizon);

    Optional<Goal> findByIdAndUserId(String id, String userId);

    void deleteByUserId(String userId);
}
