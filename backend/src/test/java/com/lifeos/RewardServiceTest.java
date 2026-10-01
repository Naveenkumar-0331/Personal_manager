package com.lifeos;

import com.lifeos.dto.RewardRedeemRequest;
import com.lifeos.dto.RewardTransactionResponse;
import com.lifeos.dto.RewardWalletSummaryDto;
import com.lifeos.exception.InsufficientBalanceException;
import com.lifeos.model.*;
import com.lifeos.repository.RewardTargetRepository;
import com.lifeos.repository.RewardTransactionRepository;
import com.lifeos.repository.UserPreferenceRepository;
import com.lifeos.service.RewardService;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.util.Collections;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
public class RewardServiceTest {

    @Mock
    private RewardTransactionRepository transactionRepository;

    @Mock
    private RewardTargetRepository targetRepository;

    @Mock
    private UserPreferenceRepository preferenceRepository;

    @InjectMocks
    private RewardService rewardService;

    private String userId = "user-123";

    @Test
    void testWalletSummaryCalculation() {
        when(transactionRepository.sumTotalMonetaryEarned(userId)).thenReturn(new BigDecimal("500.00"));
        when(transactionRepository.sumTotalMonetaryRedeemed(userId)).thenReturn(new BigDecimal("150.00"));
        when(transactionRepository.sumTotalAdjustments(userId)).thenReturn(BigDecimal.ZERO);
        when(transactionRepository.countNonMonetaryEarned(userId)).thenReturn(2L);
        when(transactionRepository.countNonMonetaryEnjoyed(userId)).thenReturn(1L);
        when(preferenceRepository.findById(userId)).thenReturn(Optional.empty());

        RewardWalletSummaryDto summary = rewardService.getWalletSummary(userId);

        assertEquals(new BigDecimal("500.00"), summary.getTotalMonetaryEarned());
        assertEquals(new BigDecimal("150.00"), summary.getTotalMonetaryRedeemed());
        assertEquals(new BigDecimal("350.00"), summary.getAvailableMonetaryBalance());
        assertEquals(2L, summary.getTotalNonMonetaryEarned());
    }

    @Test
    void testRedeemMonetaryRewardSuccess() {
        when(transactionRepository.sumTotalMonetaryEarned(userId)).thenReturn(new BigDecimal("500.00"));
        when(transactionRepository.sumTotalMonetaryRedeemed(userId)).thenReturn(new BigDecimal("100.00"));
        when(transactionRepository.sumTotalAdjustments(userId)).thenReturn(BigDecimal.ZERO);
        when(transactionRepository.save(any(RewardTransaction.class))).thenAnswer(i -> i.getArgument(0));

        RewardRedeemRequest req = new RewardRedeemRequest();
        req.setAmount(new BigDecimal("200.00"));
        req.setDescription("Treat coffee");

        RewardTransactionResponse res = rewardService.redeemMonetaryReward(userId, req);

        assertNotNull(res);
        assertEquals(new BigDecimal("200.00"), res.getAmount());
        assertEquals(TransactionType.REDEEMED_MONETARY, res.getTransactionType());
    }

    @Test
    void testRedeemMonetaryRewardThrowsInsufficientBalance() {
        when(transactionRepository.sumTotalMonetaryEarned(userId)).thenReturn(new BigDecimal("100.00"));
        when(transactionRepository.sumTotalMonetaryRedeemed(userId)).thenReturn(new BigDecimal("80.00"));
        when(transactionRepository.sumTotalAdjustments(userId)).thenReturn(BigDecimal.ZERO);

        RewardRedeemRequest req = new RewardRedeemRequest();
        req.setAmount(new BigDecimal("50.00"));

        assertThrows(InsufficientBalanceException.class, () -> {
            rewardService.redeemMonetaryReward(userId, req);
        });
    }

    @Test
    void testIssueTaskRewardsIdempotent() {
        Task task = new Task();
        task.setId("task-99");
        task.setUserId(userId);
        task.setTitle("Complete Report");
        task.setMonetaryRewardAmount(new BigDecimal("300.00"));
        task.setRewardIssued(true); // Already issued

        rewardService.issueTaskRewards(task);

        verify(transactionRepository, never()).save(any());
    }
}
