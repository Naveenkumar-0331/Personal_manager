package com.lifeos.controller;

import com.lifeos.dto.UserPreferenceDto;
import com.lifeos.security.UserPrincipal;
import com.lifeos.service.UserService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/v1/user")
public class UserController {

    private final UserService userService;

    public UserController(UserService userService) {
        this.userService = userService;
    }

    @PutMapping("/preferences")
    public ResponseEntity<UserPreferenceDto> updatePreferences(
            @AuthenticationPrincipal UserPrincipal userPrincipal,
            @Valid @RequestBody UserPreferenceDto request) {
        return ResponseEntity.ok(userService.updatePreferences(userPrincipal.getId(), request));
    }

    @PostMapping("/load-sample-data")
    public ResponseEntity<Map<String, String>> loadSampleData(
            @AuthenticationPrincipal UserPrincipal userPrincipal) {
        userService.loadSampleData(userPrincipal.getId());
        return ResponseEntity.ok(Map.of("message", "Sample data loaded successfully"));
    }

    @GetMapping("/export")
    public ResponseEntity<Map<String, Object>> exportData(
            @AuthenticationPrincipal UserPrincipal userPrincipal) {
        return ResponseEntity.ok(userService.exportUserData(userPrincipal.getId()));
    }

    @DeleteMapping("/account")
    public ResponseEntity<Void> deleteAccount(
            @AuthenticationPrincipal UserPrincipal userPrincipal) {
        userService.deleteAccount(userPrincipal.getId());
        return ResponseEntity.noContent().build();
    }
}
