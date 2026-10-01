package com.lifeos.controller;

import com.lifeos.dto.*;
import com.lifeos.security.UserPrincipal;
import com.lifeos.service.RewardService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/rewards")
public class RewardController {

    private final RewardService rewardService;

    public RewardController(RewardService rewardService) {
        this.rewardService = rewardService;
    }

    @GetMapping("/summary")
    public ResponseEntity<RewardWalletSummaryDto> getWalletSummary(
            @AuthenticationPrincipal UserPrincipal userPrincipal) {
        return ResponseEntity.ok(rewardService.getWalletSummary(userPrincipal.getId()));
    }

    @GetMapping("/transactions")
    public ResponseEntity<List<RewardTransactionResponse>> getTransactions(
            @AuthenticationPrincipal UserPrincipal userPrincipal) {
        return ResponseEntity.ok(rewardService.getTransactions(userPrincipal.getId()));
    }

    @PostMapping("/redeem")
    public ResponseEntity<RewardTransactionResponse> redeemMonetaryReward(
            @AuthenticationPrincipal UserPrincipal userPrincipal,
            @Valid @RequestBody RewardRedeemRequest request) {
        return ResponseEntity.ok(rewardService.redeemMonetaryReward(userPrincipal.getId(), request));
    }

    @PostMapping("/enjoy/{transactionId}")
    public ResponseEntity<RewardTransactionResponse> markNonMonetaryEnjoyed(
            @AuthenticationPrincipal UserPrincipal userPrincipal,
            @PathVariable String transactionId) {
        return ResponseEntity.ok(rewardService.markNonMonetaryEnjoyed(userPrincipal.getId(), transactionId));
    }

    @PostMapping("/adjust")
    public ResponseEntity<RewardTransactionResponse> adjustRewardBalance(
            @AuthenticationPrincipal UserPrincipal userPrincipal,
            @Valid @RequestBody RewardAdjustmentRequest request) {
        return ResponseEntity.ok(rewardService.adjustRewardBalance(userPrincipal.getId(), request));
    }

    @GetMapping("/targets")
    public ResponseEntity<List<RewardTargetResponse>> getTargets(
            @AuthenticationPrincipal UserPrincipal userPrincipal) {
        return ResponseEntity.ok(rewardService.getTargets(userPrincipal.getId()));
    }

    @PostMapping("/targets")
    public ResponseEntity<RewardTargetResponse> createTarget(
            @AuthenticationPrincipal UserPrincipal userPrincipal,
            @Valid @RequestBody RewardTargetRequest request) {
        return ResponseEntity.ok(rewardService.createTarget(userPrincipal.getId(), request));
    }

    @DeleteMapping("/targets/{id}")
    public ResponseEntity<Void> deleteTarget(
            @AuthenticationPrincipal UserPrincipal userPrincipal,
            @PathVariable String id) {
        rewardService.deleteTarget(userPrincipal.getId(), id);
        return ResponseEntity.noContent().build();
    }
}
