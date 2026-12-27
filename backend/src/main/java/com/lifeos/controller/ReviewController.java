package com.lifeos.controller;

import com.lifeos.dto.CreateReviewRequest;
import com.lifeos.dto.ReviewDto;
import com.lifeos.security.UserPrincipal;
import com.lifeos.service.ReviewService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/reviews")
@RequiredArgsConstructor
public class ReviewController {

    private final ReviewService reviewService;

    @GetMapping
    public ResponseEntity<List<ReviewDto>> getReviews(@AuthenticationPrincipal UserPrincipal userPrincipal) {
        return ResponseEntity.ok(reviewService.getUserReviews(userPrincipal.getId()));
    }

    @PostMapping
    public ResponseEntity<ReviewDto> saveReview(
            @AuthenticationPrincipal UserPrincipal userPrincipal,
            @Valid @RequestBody CreateReviewRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(reviewService.saveReview(userPrincipal.getId(), request));
    }
}
