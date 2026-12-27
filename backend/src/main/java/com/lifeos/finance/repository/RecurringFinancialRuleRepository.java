package com.lifeos.finance.repository;

import com.lifeos.finance.model.RecurringFinancialRule;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface RecurringFinancialRuleRepository extends JpaRepository<RecurringFinancialRule, String> {
    List<RecurringFinancialRule> findByUserIdOrderByNextDueDateAsc(String userId);
    Optional<RecurringFinancialRule> findByIdAndUserId(String id, String userId);
}
