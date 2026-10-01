package com.lifeos.controller;

import com.lifeos.dto.GoalRequest;
import com.lifeos.dto.GoalResponse;
import com.lifeos.model.GoalHorizon;
import com.lifeos.security.UserPrincipal;
import com.lifeos.service.GoalService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/goals")
public class GoalController {

    private final GoalService goalService;

    public GoalController(GoalService goalService) {
        this.goalService = goalService;
    }

    @PostMapping
    public ResponseEntity<GoalResponse> createGoal(
            @AuthenticationPrincipal UserPrincipal userPrincipal,
            @Valid @RequestBody GoalRequest request) {
        return ResponseEntity.ok(goalService.createGoal(userPrincipal.getId(), request));
    }

    @GetMapping
    public ResponseEntity<List<GoalResponse>> getGoals(
            @AuthenticationPrincipal UserPrincipal userPrincipal,
            @RequestParam(required = false) GoalHorizon horizon) {
        return ResponseEntity.ok(goalService.getGoals(userPrincipal.getId(), horizon));
    }

    @GetMapping("/{id}")
    public ResponseEntity<GoalResponse> getGoalById(
            @AuthenticationPrincipal UserPrincipal userPrincipal,
            @PathVariable String id) {
        return ResponseEntity.ok(goalService.getGoalById(userPrincipal.getId(), id));
    }

    @PutMapping("/{id}")
    public ResponseEntity<GoalResponse> updateGoal(
            @AuthenticationPrincipal UserPrincipal userPrincipal,
            @PathVariable String id,
            @Valid @RequestBody GoalRequest request) {
        return ResponseEntity.ok(goalService.updateGoal(userPrincipal.getId(), id, request));
    }

    @PatchMapping("/{id}/progress")
    public ResponseEntity<GoalResponse> updateMeasurableProgress(
            @AuthenticationPrincipal UserPrincipal userPrincipal,
            @PathVariable String id,
            @RequestBody Map<String, BigDecimal> payload) {
        BigDecimal currentValue = payload.get("currentValue");
        return ResponseEntity.ok(goalService.updateMeasurableProgress(userPrincipal.getId(), id, currentValue));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteGoal(
            @AuthenticationPrincipal UserPrincipal userPrincipal,
            @PathVariable String id) {
        goalService.deleteGoal(userPrincipal.getId(), id);
        return ResponseEntity.noContent().build();
    }
}
