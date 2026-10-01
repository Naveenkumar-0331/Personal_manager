package com.lifeos.repository;

import com.lifeos.model.RewardTransaction;
import com.lifeos.model.TransactionType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

public interface RewardTransactionRepository extends JpaRepository<RewardTransaction, String> {
    List<RewardTransaction> findByUserIdOrderByCreatedAtDesc(String userId);

    List<RewardTransaction> findByUserIdAndSourceTaskId(String userId, String sourceTaskId);

    Optional<RewardTransaction> findFirstByUserIdAndSourceTaskIdAndTransactionType(String userId, String sourceTaskId, TransactionType transactionType);

    @Query("SELECT COALESCE(SUM(t.amount), 0) FROM RewardTransaction t WHERE t.userId = :userId AND t.transactionType = 'EARNED_MONETARY' AND t.status = 'COMPLETED'")
    BigDecimal sumTotalMonetaryEarned(@Param("userId") String userId);

    @Query("SELECT COALESCE(SUM(t.amount), 0) FROM RewardTransaction t WHERE t.userId = :userId AND t.transactionType = 'REDEEMED_MONETARY' AND t.status = 'COMPLETED'")
    BigDecimal sumTotalMonetaryRedeemed(@Param("userId") String userId);

    @Query("SELECT COALESCE(SUM(t.amount), 0) FROM RewardTransaction t WHERE t.userId = :userId AND t.transactionType = 'ADJUSTMENT' AND t.status = 'COMPLETED'")
    BigDecimal sumTotalAdjustments(@Param("userId") String userId);

    @Query("SELECT COUNT(t) FROM RewardTransaction t WHERE t.userId = :userId AND t.transactionType = 'EARNED_NON_MONETARY' AND t.status = 'COMPLETED'")
    long countNonMonetaryEarned(@Param("userId") String userId);

    @Query("SELECT COUNT(t) FROM RewardTransaction t WHERE t.userId = :userId AND t.transactionType = 'ENJOYED_NON_MONETARY' AND t.status = 'COMPLETED'")
    long countNonMonetaryEnjoyed(@Param("userId") String userId);

    void deleteByUserId(String userId);
}
