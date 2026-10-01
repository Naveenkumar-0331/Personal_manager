package com.lifeos.controller;

import com.lifeos.dto.InsightsSummaryDto;
import com.lifeos.security.UserPrincipal;
import com.lifeos.service.InsightsService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/insights")
public class InsightsController {

    private final InsightsService insightsService;

    public InsightsController(InsightsService insightsService) {
        this.insightsService = insightsService;
    }

    @GetMapping
    public ResponseEntity<InsightsSummaryDto> getInsights(
            @AuthenticationPrincipal UserPrincipal userPrincipal) {
        return ResponseEntity.ok(insightsService.getInsights(userPrincipal.getId()));
    }
}
