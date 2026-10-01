package com.lifeos.repository;

import com.lifeos.model.BucketListItem;
import com.lifeos.model.BucketListStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

public interface BucketListItemRepository extends JpaRepository<BucketListItem, String> {
    List<BucketListItem> findByUserIdOrderByDateAddedDesc(String userId);

    List<BucketListItem> findByUserIdAndStatus(String userId, BucketListStatus status);

    Optional<BucketListItem> findByIdAndUserId(String id, String userId);

    @Query("SELECT COALESCE(SUM(b.estimatedPrice), 0) FROM BucketListItem b WHERE b.userId = :userId AND b.status IN ('WANT', 'SAVING', 'READY_TO_BUY')")
    BigDecimal sumEstimatedPendingCost(@Param("userId") String userId);

    void deleteByUserId(String userId);
}
