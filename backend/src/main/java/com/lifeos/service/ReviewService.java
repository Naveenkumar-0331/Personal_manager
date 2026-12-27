package com.lifeos.service;

import com.lifeos.dto.CreateReviewRequest;
import com.lifeos.dto.ReviewDto;
import com.lifeos.exception.ResourceNotFoundException;
import com.lifeos.model.Review;
import com.lifeos.model.User;
import com.lifeos.repository.ReviewRepository;
import com.lifeos.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ReviewService {

    private final ReviewRepository reviewRepository;
    private final UserRepository userRepository;

    @Transactional(readOnly = true)
    public List<ReviewDto> getUserReviews(String userId) {
        return reviewRepository.findByUserIdOrderByReviewDateDesc(userId)
                .stream()
                .map(this::mapToDto)
                .collect(Collectors.toList());
    }

    @Transactional
    public ReviewDto saveReview(String userId, CreateReviewRequest request) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User", userId));

        LocalDate date = request.getReviewDate() != null ? request.getReviewDate() : LocalDate.now();
        Optional<Review> existing = reviewRepository.findByUserIdAndReviewTypeAndReviewDate(userId, request.getReviewType(), date);

        Review review;
        if (existing.isPresent()) {
            review = existing.get();
            review.setWentWell(request.getWentWell());
            review.setDidntGoWell(request.getDidntGoWell());
            review.setToImprove(request.getToImprove());
            review.setNextPriorities(request.getNextPriorities());
            review.setProductivityScore(request.getProductivityScore());
        } else {
            review = Review.builder()
                    .user(user)
                    .reviewType(request.getReviewType())
                    .reviewDate(date)
                    .wentWell(request.getWentWell())
                    .didntGoWell(request.getDidntGoWell())
                    .toImprove(request.getToImprove())
                    .nextPriorities(request.getNextPriorities())
                    .productivityScore(request.getProductivityScore())
                    .build();
        }

        Review saved = reviewRepository.save(review);
        return mapToDto(saved);
    }

    public ReviewDto mapToDto(Review r) {
        return ReviewDto.builder()
                .id(r.getId())
                .reviewType(r.getReviewType())
                .reviewDate(r.getReviewDate())
                .wentWell(r.getWentWell())
                .didntGoWell(r.getDidntGoWell())
                .toImprove(r.getToImprove())
                .nextPriorities(r.getNextPriorities())
                .productivityScore(r.getProductivityScore())
                .build();
    }
}
