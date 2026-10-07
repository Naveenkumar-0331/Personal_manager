package com.lifeos.finance;

import com.lifeos.finance.dto.CreateTransactionRequest;
import com.lifeos.finance.dto.FinancialTransactionDto;
import com.lifeos.finance.model.FinancialAccount;
import com.lifeos.finance.model.FinancialTransaction;
import com.lifeos.finance.model.enums.AccountStatus;
import com.lifeos.finance.model.enums.AccountType;
import com.lifeos.finance.model.enums.BalanceSource;
import com.lifeos.finance.model.enums.FinancialTransactionType;
import com.lifeos.finance.model.enums.PaymentMethod;
import com.lifeos.finance.repository.FinancialAccountRepository;
import com.lifeos.finance.repository.FinancialCategoryRepository;
import com.lifeos.finance.repository.FinancialTransactionRepository;
import com.lifeos.finance.service.FinancialTransactionService;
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
class FinancialTransactionServiceTest {

    @Mock
    private FinancialTransactionRepository transactionRepository;

    @Mock
    private FinancialAccountRepository accountRepository;

    @Mock
    private FinancialCategoryRepository categoryRepository;

    @Mock
    private UserRepository userRepository;

    @InjectMocks
    private FinancialTransactionService transactionService;

    private User testUser;
    private FinancialAccount sourceAccount;

    @BeforeEach
    void setUp() {
        testUser = new User();
        testUser.setId("user-1");

        sourceAccount = FinancialAccount.builder()
                .id("acc-1")
                .user(testUser)
                .name("Savings")
                .institution("ICICI")
                .accountType(AccountType.SAVINGS)
                .currency("INR")
                .openingBalance(new BigDecimal("10000.00"))
                .currentBalance(new BigDecimal("10000.00"))
                .accountStatus(AccountStatus.ACTIVE)
                .balanceSource(BalanceSource.MANUAL)
                .build();
    }

    @Test
    void createExpenseTransaction_UpdatesAccountBalanceCorrectly() {
        CreateTransactionRequest req = new CreateTransactionRequest();
        req.setDescription("Grocery Shopping");
        req.setAmount(new BigDecimal("2500.00"));
        req.setTransactionType(FinancialTransactionType.EXPENSE);
        req.setPaymentMethod(PaymentMethod.UPI);
        req.setSourceAccountId("acc-1");

        when(userRepository.findById("user-1")).thenReturn(Optional.of(testUser));
        when(accountRepository.findByIdAndUserId("acc-1", "user-1")).thenReturn(Optional.of(sourceAccount));
        when(transactionRepository.save(any(FinancialTransaction.class))).thenAnswer(i -> {
            FinancialTransaction tx = i.getArgument(0);
            tx.setId("tx-100");
            return tx;
        });

        FinancialTransactionDto dto = transactionService.createTransaction("user-1", req);

        assertNotNull(dto);
        assertEquals(new BigDecimal("2500.00"), dto.getAmount());
        assertEquals(FinancialTransactionType.EXPENSE, dto.getTransactionType());

        // Verify balance decreased from 10000 to 7500
        assertEquals(new BigDecimal("7500.00"), sourceAccount.getCurrentBalance());
        verify(accountRepository, times(1)).save(sourceAccount);
    }
}
