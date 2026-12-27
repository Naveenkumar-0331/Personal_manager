package com.lifeos.finance;

import com.lifeos.exception.ResourceNotFoundException;
import com.lifeos.finance.dto.CreateAccountRequest;
import com.lifeos.finance.dto.FinancialAccountDto;
import com.lifeos.finance.model.FinancialAccount;
import com.lifeos.finance.model.enums.AccountStatus;
import com.lifeos.finance.model.enums.AccountType;
import com.lifeos.finance.model.enums.BalanceSource;
import com.lifeos.finance.repository.FinancialAccountRepository;
import com.lifeos.finance.service.FinancialAccountService;
import com.lifeos.model.User;
import com.lifeos.repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class FinancialAccountServiceTest {

    @Mock
    private FinancialAccountRepository accountRepository;

    @Mock
    private UserRepository userRepository;

    @InjectMocks
    private FinancialAccountService accountService;

    private User testUser;

    @BeforeEach
    void setUp() {
        testUser = new User();
        testUser.setId("user-1");
        testUser.setEmail("test@lifeos.com");
        testUser.setFullName("Test User");
    }

    @Test
    void createAccount_Success() {
        CreateAccountRequest req = new CreateAccountRequest();
        req.setName("HDFC Savings");
        req.setInstitution("HDFC Bank");
        req.setAccountType(AccountType.SAVINGS);
        req.setOpeningBalance(new BigDecimal("50000.00"));
        req.setAccountNumber("123456789012");
        req.setBalanceSource(BalanceSource.MANUAL);

        when(userRepository.findById("user-1")).thenReturn(Optional.of(testUser));
        when(accountRepository.save(any(FinancialAccount.class))).thenAnswer(invocation -> {
            FinancialAccount acc = invocation.getArgument(0);
            acc.setId("acc-123");
            return acc;
        });

        FinancialAccountDto created = accountService.createAccount("user-1", req);

        assertNotNull(created);
        assertEquals("HDFC Savings", created.getName());
        assertEquals("HDFC Bank", created.getInstitution());
        assertEquals(AccountType.SAVINGS, created.getAccountType());
        assertEquals(new BigDecimal("50000.00"), created.getOpeningBalance());
        assertEquals("****9012", created.getMaskedAccountNumber());
        assertEquals(AccountStatus.ACTIVE, created.getAccountStatus());
        verify(accountRepository, times(1)).save(any(FinancialAccount.class));
    }

    @Test
    void archiveAccount_Success() {
        FinancialAccount existing = FinancialAccount.builder()
                .id("acc-1")
                .user(testUser)
                .name("Old Account")
                .institution("SBI")
                .accountType(AccountType.SAVINGS)
                .currency("INR")
                .openingBalance(BigDecimal.ZERO)
                .currentBalance(BigDecimal.ZERO)
                .accountStatus(AccountStatus.ACTIVE)
                .balanceSource(BalanceSource.MANUAL)
                .build();

        when(accountRepository.findByIdAndUserId("acc-1", "user-1")).thenReturn(Optional.of(existing));
        when(accountRepository.save(any(FinancialAccount.class))).thenAnswer(i -> i.getArgument(0));

        FinancialAccountDto archived = accountService.archiveAccount("user-1", "acc-1");

        assertNotNull(archived);
        assertEquals(AccountStatus.ARCHIVED, archived.getAccountStatus());
    }
}
