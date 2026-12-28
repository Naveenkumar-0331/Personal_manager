package com.lifeos.controller;

import com.lifeos.dto.CreateHealthLogRequest;
import com.lifeos.dto.HealthLogDto;
import com.lifeos.security.UserPrincipal;
import com.lifeos.service.HealthService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/v1/health")
@RequiredArgsConstructor
public class HealthController {

    private final HealthService healthService;

    @GetMapping
    public ResponseEntity<List<HealthLogDto>> getHealthLogs(
            @AuthenticationPrincipal UserPrincipal userPrincipal,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date) {
        return ResponseEntity.ok(healthService.getHealthLogsByDate(userPrincipal.getId(), date));
    }

    @PostMapping
    public ResponseEntity<HealthLogDto> logHealthActivity(
            @AuthenticationPrincipal UserPrincipal userPrincipal,
            @Valid @RequestBody CreateHealthLogRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(healthService.logHealthActivity(userPrincipal.getId(), request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteLog(
            @AuthenticationPrincipal UserPrincipal userPrincipal,
            @PathVariable String id) {
        healthService.deleteLog(userPrincipal.getId(), id);
        return ResponseEntity.noContent().build();
    }
}
