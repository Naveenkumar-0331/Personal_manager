package com.lifeos.finance.repository;

import com.lifeos.finance.model.InvestmentHolding;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

@Repository
public interface InvestmentHoldingRepository extends JpaRepository<InvestmentHolding, String> {
    List<InvestmentHolding> findByUserIdOrderByCreatedAtDesc(String userId);
    Optional<InvestmentHolding> findByIdAndUserId(String id, String userId);

    @Query("SELECT SUM(h.quantity * h.currentPrice) FROM InvestmentHolding h WHERE h.user.id = :userId")
    BigDecimal getTotalPortfolioValue(@Param("userId") String userId);

    @Query("SELECT SUM(h.totalInvested) FROM InvestmentHolding h WHERE h.user.id = :userId")
    BigDecimal getTotalInvestedAmount(@Param("userId") String userId);
}
