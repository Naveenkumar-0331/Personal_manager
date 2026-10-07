package com.lifeos.finance.controller;

import com.lifeos.finance.dto.CreateAccountRequest;
import com.lifeos.finance.dto.FinancialAccountDto;
import com.lifeos.finance.service.FinancialAccountService;
import com.lifeos.security.UserPrincipal;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/finance/accounts")
@RequiredArgsConstructor
public class FinancialAccountController {

    private final FinancialAccountService accountService;

    @GetMapping
    public ResponseEntity<List<FinancialAccountDto>> getUserAccounts(@AuthenticationPrincipal UserPrincipal userPrincipal) {
        return ResponseEntity.ok(accountService.getUserAccounts(userPrincipal.getId()));
    }

    @GetMapping("/{id}")
    public ResponseEntity<FinancialAccountDto> getAccountById(
            @AuthenticationPrincipal UserPrincipal userPrincipal,
            @PathVariable String id) {
        return ResponseEntity.ok(accountService.getAccountById(userPrincipal.getId(), id));
    }

    @PostMapping
    public ResponseEntity<FinancialAccountDto> createAccount(
            @AuthenticationPrincipal UserPrincipal userPrincipal,
            @Valid @RequestBody CreateAccountRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(accountService.createAccount(userPrincipal.getId(), request));
    }

    @PutMapping("/{id}/archive")
    public ResponseEntity<FinancialAccountDto> archiveAccount(
            @AuthenticationPrincipal UserPrincipal userPrincipal,
            @PathVariable String id) {
        return ResponseEntity.ok(accountService.archiveAccount(userPrincipal.getId(), id));
    }
}
