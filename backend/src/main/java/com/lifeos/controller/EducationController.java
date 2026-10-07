package com.lifeos.controller;

import com.lifeos.dto.CreateStudySessionRequest;
import com.lifeos.dto.EducationSubjectDto;
import com.lifeos.dto.StudySessionDto;
import com.lifeos.security.UserPrincipal;
import com.lifeos.service.EducationService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/education")
@RequiredArgsConstructor
public class EducationController {

    private final EducationService educationService;

    @GetMapping("/subjects")
    public ResponseEntity<List<EducationSubjectDto>> getSubjects(@AuthenticationPrincipal UserPrincipal userPrincipal) {
        return ResponseEntity.ok(educationService.getUserSubjects(userPrincipal.getId()));
    }

    @PostMapping("/subjects")
    public ResponseEntity<EducationSubjectDto> createSubject(
            @AuthenticationPrincipal UserPrincipal userPrincipal,
            @RequestBody EducationSubjectDto dto) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(educationService.createSubject(userPrincipal.getId(), dto));
    }

    @GetMapping("/sessions")
    public ResponseEntity<List<StudySessionDto>> getStudySessions(@AuthenticationPrincipal UserPrincipal userPrincipal) {
        return ResponseEntity.ok(educationService.getUserStudySessions(userPrincipal.getId()));
    }

    @PostMapping("/sessions")
    public ResponseEntity<StudySessionDto> logStudySession(
            @AuthenticationPrincipal UserPrincipal userPrincipal,
            @Valid @RequestBody CreateStudySessionRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(educationService.logStudySession(userPrincipal.getId(), request));
    }
}
