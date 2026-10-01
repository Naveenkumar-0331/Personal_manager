package com.lifeos.service;

import com.lifeos.dto.*;
import com.lifeos.exception.BadRequestException;
import com.lifeos.exception.InsufficientBalanceException;
import com.lifeos.exception.ResourceNotFoundException;
import com.lifeos.model.*;
import com.lifeos.repository.RewardTargetRepository;
import com.lifeos.repository.RewardTransactionRepository;
import com.lifeos.repository.UserPreferenceRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
public class RewardService {

    private final RewardTransactionRepository transactionRepository;
    private final RewardTargetRepository targetRepository;
    private final UserPreferenceRepository preferenceRepository;

    public RewardService(RewardTransactionRepository transactionRepository,
                         RewardTargetRepository targetRepository,
                         UserPreferenceRepository preferenceRepository) {
        this.transactionRepository = transactionRepository;
        this.targetRepository = targetRepository;
        this.preferenceRepository = preferenceRepository;
    }

    @Transactional(readOnly = true)
    public RewardWalletSummaryDto getWalletSummary(String userId) {
        BigDecimal totalEarned = transactionRepository.sumTotalMonetaryEarned(userId);
        BigDecimal totalRedeemed = transactionRepository.sumTotalMonetaryRedeemed(userId);
        BigDecimal adjustments = transactionRepository.sumTotalAdjustments(userId);
        BigDecimal availableBalance = totalEarned.subtract(totalRedeemed).add(adjustments);
        if (availableBalance.compareTo(BigDecimal.ZERO) < 0) {
            availableBalance = BigDecimal.ZERO;
        }

        long nonMonetaryEarned = transactionRepository.countNonMonetaryEarned(userId);
        long nonMonetaryEnjoyed = transactionRepository.countNonMonetaryEnjoyed(userId);

        String currency = preferenceRepository.findById(userId)
                .map(UserPreference::getPreferredCurrency)
                .orElse("INR");

        List<RewardTargetResponse> targets = targetRepository.findByUserId(userId).stream()
                .map(this::mapTargetToResponse)
                .collect(Collectors.toList());

        List<RewardTransactionResponse> recentTx = transactionRepository.findByUserIdOrderByCreatedAtDesc(userId).stream()
                .limit(20)
                .map(this::mapTransactionToResponse)
                .collect(Collectors.toList());

        RewardWalletSummaryDto summary = new RewardWalletSummaryDto();
        summary.setTotalMonetaryEarned(totalEarned);
        summary.setTotalMonetaryRedeemed(totalRedeemed);
        summary.setAvailableMonetaryBalance(availableBalance);
        summary.setTotalNonMonetaryEarned(nonMonetaryEarned);
        summary.setTotalNonMonetaryEnjoyed(nonMonetaryEnjoyed);
        summary.setPreferredCurrency(currency);
        summary.setActiveTargets(targets);
        summary.setRecentTransactions(recentTx);

        return summary;
    }

    @Transactional
    public void issueTaskRewards(Task task) {
        if (Boolean.TRUE.equals(task.getRewardIssued())) {
            return; // Idempotent: already issued for this task instance
        }

        String userId = task.getUserId();
        boolean issuedAny = false;

        // Monetary Reward
        if (task.getMonetaryRewardAmount() != null && task.getMonetaryRewardAmount().compareTo(BigDecimal.ZERO) > 0) {
            RewardTransaction tx = new RewardTransaction();
            tx.setId(UUID.randomUUID().toString());
            tx.setUserId(userId);
            tx.setAmount(task.getMonetaryRewardAmount());
            tx.setCurrency(task.getMonetaryRewardCurrency() != null ? task.getMonetaryRewardCurrency() : "INR");
            tx.setTransactionType(TransactionType.EARNED_MONETARY);
            tx.setSourceTaskId(task.getId());
            tx.setDescription("Earned reward for completing task: " + task.getTitle());
            tx.setStatus(TransactionStatus.COMPLETED);
            transactionRepository.save(tx);
            issuedAny = true;
        }

        // Non-Monetary Reward
        if (task.getNonMonetaryRewardName() != null && !task.getNonMonetaryRewardName().trim().isEmpty()) {
            RewardTransaction tx = new RewardTransaction();
            tx.setId(UUID.randomUUID().toString());
            tx.setUserId(userId);
            tx.setAmount(task.getNonMonetaryRewardValue() != null ? task.getNonMonetaryRewardValue() : BigDecimal.ZERO);
            tx.setCurrency(task.getMonetaryRewardCurrency() != null ? task.getMonetaryRewardCurrency() : "INR");
            tx.setTransactionType(TransactionType.EARNED_NON_MONETARY);
            tx.setSourceTaskId(task.getId());
            tx.setNonMonetaryRewardName(task.getNonMonetaryRewardName());
            tx.setNonMonetaryRewardEmoji(task.getNonMonetaryRewardEmoji());
            tx.setDescription("Earned perk: " + task.getNonMonetaryRewardName());
            tx.setStatus(TransactionStatus.COMPLETED);
            transactionRepository.save(tx);
            issuedAny = true;
        }

        if (issuedAny) {
            task.setRewardIssued(true);
            updateRewardTargetsProgress(userId);
        }
    }

    @Transactional
    public RewardTransactionResponse redeemMonetaryReward(String userId, RewardRedeemRequest request) {
        BigDecimal totalEarned = transactionRepository.sumTotalMonetaryEarned(userId);
        BigDecimal totalRedeemed = transactionRepository.sumTotalMonetaryRedeemed(userId);
        BigDecimal adjustments = transactionRepository.sumTotalAdjustments(userId);
        BigDecimal availableBalance = totalEarned.subtract(totalRedeemed).add(adjustments);

        if (availableBalance.compareTo(request.getAmount()) < 0) {
            throw new InsufficientBalanceException("Insufficient reward balance. Available: ₹" + availableBalance + ", requested: ₹" + request.getAmount());
        }

        RewardTransaction tx = new RewardTransaction();
        tx.setId(UUID.randomUUID().toString());
        tx.setUserId(userId);
        tx.setAmount(request.getAmount());
        tx.setCurrency(request.getCurrency() != null ? request.getCurrency() : "INR");
        tx.setTransactionType(TransactionType.REDEEMED_MONETARY);
        tx.setDescription(request.getDescription());
        tx.setStatus(TransactionStatus.COMPLETED);

        RewardTransaction saved = transactionRepository.save(tx);
        return mapTransactionToResponse(saved);
    }

    @Transactional
    public RewardTransactionResponse markNonMonetaryEnjoyed(String userId, String transactionId) {
        RewardTransaction original = transactionRepository.findById(transactionId)
                .filter(t -> t.getUserId().equals(userId))
                .orElseThrow(() -> new ResourceNotFoundException("Reward transaction not found"));

        if (original.getTransactionType() != TransactionType.EARNED_NON_MONETARY) {
            throw new BadRequestException("Transaction is not a non-monetary earned reward");
        }

        RewardTransaction tx = new RewardTransaction();
        tx.setId(UUID.randomUUID().toString());
        tx.setUserId(userId);
        tx.setAmount(original.getAmount());
        tx.setCurrency(original.getCurrency());
        tx.setTransactionType(TransactionType.ENJOYED_NON_MONETARY);
        tx.setSourceTaskId(original.getSourceTaskId());
        tx.setNonMonetaryRewardName(original.getNonMonetaryRewardName());
        tx.setNonMonetaryRewardEmoji(original.getNonMonetaryRewardEmoji());
        tx.setDescription("Enjoyed perk: " + original.getNonMonetaryRewardName());
        tx.setStatus(TransactionStatus.COMPLETED);
        tx.setReferenceTransactionId(original.getId());

        RewardTransaction saved = transactionRepository.save(tx);
        return mapTransactionToResponse(saved);
    }

    @Transactional
    public RewardTransactionResponse adjustRewardBalance(String userId, RewardAdjustmentRequest request) {
        RewardTransaction tx = new RewardTransaction();
        tx.setId(UUID.randomUUID().toString());
        tx.setUserId(userId);
        tx.setAmount(request.getAmount());
        tx.setCurrency(request.getCurrency() != null ? request.getCurrency() : "INR");
        tx.setTransactionType(TransactionType.ADJUSTMENT);
        tx.setDescription("Manual Balance Adjustment: " + request.getReason());
        tx.setStatus(TransactionStatus.COMPLETED);

        RewardTransaction saved = transactionRepository.save(tx);
        return mapTransactionToResponse(saved);
    }

    @Transactional
    public RewardTargetResponse createTarget(String userId, RewardTargetRequest request) {
        RewardTarget target = new RewardTarget();
        target.setId(UUID.randomUUID().toString());
        target.setUserId(userId);
        target.setTitle(request.getTitle());
        target.setTargetType(request.getTargetType());
        target.setTargetAmount(request.getTargetAmount());
        target.setCurrentAmount(request.getCurrentAmount() != null ? request.getCurrentAmount() : BigDecimal.ZERO);
        target.setStatus(request.getStatus() != null ? request.getStatus() : RewardTargetStatus.IN_PROGRESS);

        RewardTarget saved = targetRepository.save(target);
        updateSingleTargetProgress(saved);
        return mapTargetToResponse(saved);
    }

    @Transactional
    public void updateRewardTargetsProgress(String userId) {
        List<RewardTarget> targets = targetRepository.findByUserId(userId);
        for (RewardTarget target : targets) {
            updateSingleTargetProgress(target);
        }
    }

    private void updateSingleTargetProgress(RewardTarget target) {
        String userId = target.getUserId();
        if (target.getTargetType() == RewardTargetType.MONETARY_SAVINGS) {
            BigDecimal earned = transactionRepository.sumTotalMonetaryEarned(userId);
            target.setCurrentAmount(earned);
        } else if (target.getTargetType() == RewardTargetType.NON_MONETARY_COUNT) {
            long count = transactionRepository.countNonMonetaryEarned(userId);
            target.setCurrentAmount(BigDecimal.valueOf(count));
        }

        if (target.getCurrentAmount().compareTo(target.getTargetAmount()) >= 0) {
            target.setStatus(RewardTargetStatus.ACHIEVED);
        } else {
            target.setStatus(RewardTargetStatus.IN_PROGRESS);
        }
        targetRepository.save(target);
    }

    @Transactional(readOnly = true)
    public List<RewardTransactionResponse> getTransactions(String userId) {
        return transactionRepository.findByUserIdOrderByCreatedAtDesc(userId).stream()
                .map(this::mapTransactionToResponse)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<RewardTargetResponse> getTargets(String userId) {
        return targetRepository.findByUserId(userId).stream()
                .map(this::mapTargetToResponse)
                .collect(Collectors.toList());
    }

    @Transactional
    public void deleteTarget(String userId, String targetId) {
        RewardTarget target = targetRepository.findByIdAndUserId(targetId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Reward target not found"));
        targetRepository.delete(target);
    }

    public RewardTransactionResponse mapTransactionToResponse(RewardTransaction tx) {
        RewardTransactionResponse res = new RewardTransactionResponse();
        res.setId(tx.getId());
        res.setUserId(tx.getUserId());
        res.setAmount(tx.getAmount());
        res.setCurrency(tx.getCurrency());
        res.setTransactionType(tx.getTransactionType());
        res.setSourceTaskId(tx.getSourceTaskId());
        res.setNonMonetaryRewardName(tx.getNonMonetaryRewardName());
        res.setNonMonetaryRewardEmoji(tx.getNonMonetaryRewardEmoji());
        res.setDescription(tx.getDescription());
        res.setStatus(tx.getStatus());
        res.setReferenceTransactionId(tx.getReferenceTransactionId());
        res.setCreatedAt(tx.getCreatedAt());
        return res;
    }

    public RewardTargetResponse mapTargetToResponse(RewardTarget t) {
        RewardTargetResponse res = new RewardTargetResponse();
        res.setId(t.getId());
        res.setUserId(t.getUserId());
        res.setTitle(t.getTitle());
        res.setTargetType(t.getTargetType());
        res.setTargetAmount(t.getTargetAmount());
        res.setCurrentAmount(t.getCurrentAmount());
        res.setStatus(t.getStatus());

        double pct = 0.0;
        if (t.getTargetAmount() != null && t.getTargetAmount().compareTo(BigDecimal.ZERO) > 0) {
            pct = t.getCurrentAmount().doubleValue() / t.getTargetAmount().doubleValue() * 100.0;
            if (pct > 100.0) pct = 100.0;
        }
        res.setProgressPercentage(Math.round(pct * 100.0) / 100.0);
        res.setCreatedAt(t.getCreatedAt());
        res.setUpdatedAt(t.getUpdatedAt());
        return res;
    }
}
