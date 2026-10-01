package com.lifeos.controller;

import com.lifeos.dto.BucketListItemRequest;
import com.lifeos.dto.BucketListItemResponse;
import com.lifeos.model.BucketListStatus;
import com.lifeos.security.UserPrincipal;
import com.lifeos.service.BucketListService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/bucket-list")
public class BucketListController {

    private final BucketListService bucketListService;

    public BucketListController(BucketListService bucketListService) {
        this.bucketListService = bucketListService;
    }

    @PostMapping
    public ResponseEntity<BucketListItemResponse> createItem(
            @AuthenticationPrincipal UserPrincipal userPrincipal,
            @Valid @RequestBody BucketListItemRequest request) {
        return ResponseEntity.ok(bucketListService.createItem(userPrincipal.getId(), request));
    }

    @GetMapping
    public ResponseEntity<List<BucketListItemResponse>> getItems(
            @AuthenticationPrincipal UserPrincipal userPrincipal,
            @RequestParam(required = false) BucketListStatus status) {
        return ResponseEntity.ok(bucketListService.getItems(userPrincipal.getId(), status));
    }

    @GetMapping("/{id}")
    public ResponseEntity<BucketListItemResponse> getItemById(
            @AuthenticationPrincipal UserPrincipal userPrincipal,
            @PathVariable String id) {
        return ResponseEntity.ok(bucketListService.getItemById(userPrincipal.getId(), id));
    }

    @PutMapping("/{id}")
    public ResponseEntity<BucketListItemResponse> updateItem(
            @AuthenticationPrincipal UserPrincipal userPrincipal,
            @PathVariable String id,
            @Valid @RequestBody BucketListItemRequest request) {
        return ResponseEntity.ok(bucketListService.updateItem(userPrincipal.getId(), id, request));
    }

    @PatchMapping("/{id}/purchase")
    public ResponseEntity<BucketListItemResponse> markAsPurchased(
            @AuthenticationPrincipal UserPrincipal userPrincipal,
            @PathVariable String id) {
        return ResponseEntity.ok(bucketListService.markAsPurchased(userPrincipal.getId(), id));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteItem(
            @AuthenticationPrincipal UserPrincipal userPrincipal,
            @PathVariable String id) {
        bucketListService.deleteItem(userPrincipal.getId(), id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/total-pending-cost")
    public ResponseEntity<Map<String, BigDecimal>> getTotalPendingCost(
            @AuthenticationPrincipal UserPrincipal userPrincipal) {
        BigDecimal total = bucketListService.getEstimatedTotalPendingCost(userPrincipal.getId());
        return ResponseEntity.ok(Map.of("totalPendingCost", total));
    }
}
