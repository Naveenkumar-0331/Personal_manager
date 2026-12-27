package com.lifeos.finance.controller;

import com.lifeos.finance.dto.FinanceDashboardSummaryDto;
import com.lifeos.finance.service.FinanceDashboardService;
import com.lifeos.security.UserPrincipal;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;

@RestController
@RequestMapping("/api/v1/finance/dashboard")
@RequiredArgsConstructor
public class FinanceDashboardController {

    private final FinanceDashboardService dashboardService;

    @GetMapping
    public ResponseEntity<FinanceDashboardSummaryDto> getDashboardSummary(
            @AuthenticationPrincipal UserPrincipal userPrincipal,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate) {
        FinanceDashboardSummaryDto summary = dashboardService.getDashboardSummary(userPrincipal.getId(), startDate, endDate);
        return ResponseEntity.ok(summary);
    }
}
