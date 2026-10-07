package com.lifeos.controller;

import com.lifeos.dto.LifeOsV3DashboardDto;
import com.lifeos.security.UserPrincipal;
import com.lifeos.service.UnifiedDashboardService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/dashboard/unified")
@RequiredArgsConstructor
public class UnifiedDashboardController {

    private final UnifiedDashboardService unifiedDashboardService;

    @GetMapping
    public ResponseEntity<LifeOsV3DashboardDto> getUnifiedDashboard(@AuthenticationPrincipal UserPrincipal userPrincipal) {
        return ResponseEntity.ok(unifiedDashboardService.getUnifiedDashboard(userPrincipal.getId()));
    }
}
