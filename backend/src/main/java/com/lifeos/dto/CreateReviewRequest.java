package com.lifeos.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

import java.time.LocalDate;

@Data
public class CreateReviewRequest {
    @NotBlank(message = "Review type is required")
    private String reviewType; // DAILY, WEEKLY

    private LocalDate reviewDate = LocalDate.now();
    private String wentWell;
    private String didntGoWell;
    private String toImprove;
    private String nextPriorities;
    private Integer productivityScore;
}
