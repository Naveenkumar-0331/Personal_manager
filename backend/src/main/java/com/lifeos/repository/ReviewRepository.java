package com.lifeos.repository;

import com.lifeos.model.Review;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Repository
public interface ReviewRepository extends JpaRepository<Review, String> {
    List<Review> findByUserIdOrderByReviewDateDesc(String userId);
    Optional<Review> findByUserIdAndReviewTypeAndReviewDate(String userId, String reviewType, LocalDate reviewDate);
}
