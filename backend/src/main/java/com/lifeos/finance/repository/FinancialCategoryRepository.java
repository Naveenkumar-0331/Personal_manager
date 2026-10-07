package com.lifeos.finance.repository;

import com.lifeos.finance.model.FinancialCategory;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface FinancialCategoryRepository extends JpaRepository<FinancialCategory, String> {

    @Query("SELECT c FROM FinancialCategory c WHERE c.isSystem = true OR (c.user IS NOT NULL AND c.user.id = :userId) ORDER BY c.name ASC")
    List<FinancialCategory> findAllAvailableForUser(@Param("userId") String userId);

    List<FinancialCategory> findByUserIdOrIsSystemTrue(String userId);
}
