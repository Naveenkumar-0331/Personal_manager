package com.lifeos.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ReviewDto {
    private String id;
    private String reviewType;
    private LocalDate reviewDate;
    private String wentWell;
    private String didntGoWell;
    private String toImprove;
    private String nextPriorities;
    private Integer productivityScore;
}
