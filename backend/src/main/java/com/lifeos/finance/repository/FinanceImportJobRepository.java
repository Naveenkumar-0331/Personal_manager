package com.lifeos.finance.repository;

import com.lifeos.finance.model.FinanceImportJob;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface FinanceImportJobRepository extends JpaRepository<FinanceImportJob, String> {
    List<FinanceImportJob> findByUserIdOrderByCreatedAtDesc(String userId);
}
