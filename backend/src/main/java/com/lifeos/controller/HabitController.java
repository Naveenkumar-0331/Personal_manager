package com.lifeos.controller;

import com.lifeos.dto.CreateHabitRequest;
import com.lifeos.dto.HabitDto;
import com.lifeos.security.UserPrincipal;
import com.lifeos.service.HabitService;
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
@RequestMapping("/api/v1/habits")
@RequiredArgsConstructor
public class HabitController {

    private final HabitService habitService;

    @GetMapping
    public ResponseEntity<List<HabitDto>> getUserHabits(@AuthenticationPrincipal UserPrincipal userPrincipal) {
        return ResponseEntity.ok(habitService.getUserHabits(userPrincipal.getId()));
    }

    @PostMapping
    public ResponseEntity<HabitDto> createHabit(
            @AuthenticationPrincipal UserPrincipal userPrincipal,
            @Valid @RequestBody CreateHabitRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(habitService.createHabit(userPrincipal.getId(), request));
    }

    @PostMapping("/{id}/toggle")
    public ResponseEntity<HabitDto> toggleHabitCompletion(
            @AuthenticationPrincipal UserPrincipal userPrincipal,
            @PathVariable String id,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date) {
        return ResponseEntity.ok(habitService.toggleHabitCompletion(userPrincipal.getId(), id, date));
    }

    @PutMapping("/{id}/status")
    public ResponseEntity<HabitDto> toggleHabitStatus(
            @AuthenticationPrincipal UserPrincipal userPrincipal,
            @PathVariable String id,
            @RequestParam String status) {
        return ResponseEntity.ok(habitService.toggleHabitStatus(userPrincipal.getId(), id, status));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteHabit(
            @AuthenticationPrincipal UserPrincipal userPrincipal,
            @PathVariable String id) {
        habitService.deleteHabit(userPrincipal.getId(), id);
        return ResponseEntity.noContent().build();
    }
}
