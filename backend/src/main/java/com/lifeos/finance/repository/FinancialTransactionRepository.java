package com.lifeos.finance.repository;

import com.lifeos.finance.model.FinancialTransaction;
import com.lifeos.finance.model.enums.FinancialTransactionType;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Repository
public interface FinancialTransactionRepository extends JpaRepository<FinancialTransaction, String> {

    List<FinancialTransaction> findByUserIdOrderByTransactionDateDesc(String userId);

    Page<FinancialTransaction> findByUserIdOrderByTransactionDateDesc(String userId, Pageable pageable);

    Optional<FinancialTransaction> findByIdAndUserId(String id, String userId);

    List<FinancialTransaction> findByUserIdAndTransactionDateBetweenOrderByTransactionDateDesc(
            String userId, LocalDateTime startDate, LocalDateTime endDate);

    @Query("SELECT SUM(t.amount) FROM FinancialTransaction t WHERE t.user.id = :userId AND t.transactionType = :type AND t.transactionDate BETWEEN :startDate AND :endDate")
    BigDecimal getTotalByTransactionTypeAndDateRange(
            @Param("userId") String userId,
            @Param("type") FinancialTransactionType type,
            @Param("startDate") LocalDateTime startDate,
            @Param("endDate") LocalDateTime endDate);

    @Query("SELECT SUM(t.amount) FROM FinancialTransaction t WHERE t.user.id = :userId AND t.category.id = :categoryId AND t.transactionType = com.lifeos.finance.model.enums.FinancialTransactionType.EXPENSE AND t.transactionDate BETWEEN :startDate AND :endDate")
    BigDecimal getCategorySpending(
            @Param("userId") String userId,
            @Param("categoryId") String categoryId,
            @Param("startDate") LocalDateTime startDate,
            @Param("endDate") LocalDateTime endDate);

    Optional<FinancialTransaction> findFirstByUserIdAndExternalReferenceId(String userId, String externalReferenceId);

    @Query("SELECT t FROM FinancialTransaction t WHERE t.user.id = :userId AND ABS(t.amount - :amount) < 0.001 AND t.transactionDate BETWEEN :startDate AND :endDate")
    List<FinancialTransaction> findPotentialDuplicates(
            @Param("userId") String userId,
            @Param("amount") BigDecimal amount,
            @Param("startDate") LocalDateTime startDate,
            @Param("endDate") LocalDateTime endDate);
}
