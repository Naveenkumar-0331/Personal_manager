package com.lifeos.finance.repository;

import com.lifeos.finance.model.InvestmentTransaction;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface InvestmentTransactionRepository extends JpaRepository<InvestmentTransaction, String> {
    List<InvestmentTransaction> findByHoldingIdOrderByTransactionDateDesc(String holdingId);
    List<InvestmentTransaction> findByUserIdOrderByTransactionDateDesc(String userId);
}
