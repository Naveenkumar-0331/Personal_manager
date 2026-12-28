package com.lifeos.finance.controller;

import com.lifeos.finance.dto.CreateBudgetRequest;
import com.lifeos.finance.dto.FinancialBudgetDto;
import com.lifeos.finance.service.FinancialBudgetService;
import com.lifeos.security.UserPrincipal;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/finance/budgets")
@RequiredArgsConstructor
public class FinancialBudgetController {

    private final FinancialBudgetService budgetService;

    @GetMapping
    public ResponseEntity<List<FinancialBudgetDto>> getUserBudgets(@AuthenticationPrincipal UserPrincipal userPrincipal) {
        return ResponseEntity.ok(budgetService.getUserBudgets(userPrincipal.getId()));
    }

    @PostMapping
    public ResponseEntity<FinancialBudgetDto> createBudget(
            @AuthenticationPrincipal UserPrincipal userPrincipal,
            @Valid @RequestBody CreateBudgetRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(budgetService.createBudget(userPrincipal.getId(), request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(
            @AuthenticationPrincipal UserPrincipal userPrincipal,
            @PathVariable String id) {
        budgetService.deleteBudget(userPrincipal.getId(), id);
        return ResponseEntity.noContent().build();
    }
}
