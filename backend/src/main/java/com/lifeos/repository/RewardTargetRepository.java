package com.lifeos.repository;

import com.lifeos.model.RewardTarget;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface RewardTargetRepository extends JpaRepository<RewardTarget, String> {
    List<RewardTarget> findByUserId(String userId);

    Optional<RewardTarget> findByIdAndUserId(String id, String userId);

    void deleteByUserId(String userId);
}
