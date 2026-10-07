package com.lifeos.finance.repository;

import com.lifeos.finance.model.FinancialBudget;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface FinancialBudgetRepository extends JpaRepository<FinancialBudget, String> {
    List<FinancialBudget> findByUserIdOrderByCreatedAtDesc(String userId);
    Optional<FinancialBudget> findByIdAndUserId(String id, String userId);
}
