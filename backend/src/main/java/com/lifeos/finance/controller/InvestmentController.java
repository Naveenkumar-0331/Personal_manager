package com.lifeos.finance.controller;

import com.lifeos.finance.dto.CreateHoldingRequest;
import com.lifeos.finance.dto.InvestmentHoldingDto;
import com.lifeos.finance.service.InvestmentService;
import com.lifeos.security.UserPrincipal;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/finance/investments")
@RequiredArgsConstructor
public class InvestmentController {

    private final InvestmentService investmentService;

    @GetMapping
    public ResponseEntity<List<InvestmentHoldingDto>> getUserHoldings(@AuthenticationPrincipal UserPrincipal userPrincipal) {
        return ResponseEntity.ok(investmentService.getUserHoldings(userPrincipal.getId()));
    }

    @PostMapping
    public ResponseEntity<InvestmentHoldingDto> createHolding(
            @AuthenticationPrincipal UserPrincipal userPrincipal,
            @Valid @RequestBody CreateHoldingRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(investmentService.createHolding(userPrincipal.getId(), request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(
            @AuthenticationPrincipal UserPrincipal userPrincipal,
            @PathVariable String id) {
        investmentService.deleteHolding(userPrincipal.getId(), id);
        return ResponseEntity.noContent().build();
    }
}
