package com.lifeos.finance.repository;

import com.lifeos.finance.model.FinancialAccount;
import com.lifeos.finance.model.enums.AccountStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

@Repository
public interface FinancialAccountRepository extends JpaRepository<FinancialAccount, String> {

    List<FinancialAccount> findByUserIdOrderByCreatedAtDesc(String userId);

    List<FinancialAccount> findByUserIdAndAccountStatusOrderByCreatedAtDesc(String userId, AccountStatus accountStatus);

    Optional<FinancialAccount> findByIdAndUserId(String id, String userId);

    @Query("SELECT SUM(a.currentBalance) FROM FinancialAccount a WHERE a.user.id = :userId AND a.accountStatus = 'ACTIVE' AND a.accountType IN ('SAVINGS', 'CURRENT', 'CASH', 'DIGITAL_WALLET')")
    BigDecimal getAvailableCashBalance(@Param("userId") String userId);

    @Query("SELECT SUM(a.currentBalance) FROM FinancialAccount a WHERE a.user.id = :userId AND a.accountStatus = 'ACTIVE' AND a.accountType IN ('SAVINGS', 'CURRENT', 'CASH', 'DIGITAL_WALLET', 'INVESTMENT', 'OTHER_ASSET') AND a.currentBalance > 0")
    BigDecimal getTotalAssets(@Param("userId") String userId);

    @Query("SELECT SUM(ABS(a.currentBalance)) FROM FinancialAccount a WHERE a.user.id = :userId AND a.accountStatus = 'ACTIVE' AND (a.accountType IN ('CREDIT_CARD', 'LOAN', 'LIABILITY') OR a.currentBalance < 0)")
    BigDecimal getTotalLiabilities(@Param("userId") String userId);
}
