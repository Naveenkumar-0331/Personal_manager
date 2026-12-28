package com.lifeos.controller;

import com.lifeos.security.UserPrincipal;
import com.lifeos.service.LearningService;
import com.lifeos.service.LearningService.CourseRequest;
import com.lifeos.service.LearningService.CourseView;
import com.lifeos.service.LearningService.ExamRequest;
import com.lifeos.service.LearningService.ExamView;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1")
@RequiredArgsConstructor
public class LearningController {

    private final LearningService learningService;

    @GetMapping("/education/courses")
    public List<CourseView> courses(@AuthenticationPrincipal UserPrincipal user) {
        return learningService.getCourses(user.getId());
    }

    @PostMapping("/education/courses")
    public ResponseEntity<CourseView> createCourse(@AuthenticationPrincipal UserPrincipal user,
                                                   @RequestBody CourseRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(learningService.createCourse(user.getId(), request));
    }

    @PutMapping("/education/courses/{id}/progress")
    public CourseView updateProgress(@AuthenticationPrincipal UserPrincipal user,
                                     @PathVariable String id, @RequestParam int progress) {
        return learningService.updateProgress(user.getId(), id, progress);
    }

    @DeleteMapping("/education/courses/{id}")
    public ResponseEntity<Void> deleteCourse(@AuthenticationPrincipal UserPrincipal user, @PathVariable String id) {
        learningService.deleteCourse(user.getId(), id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/education/exams")
    public List<ExamView> exams(@AuthenticationPrincipal UserPrincipal user) {
        return learningService.getExams(user.getId());
    }

    @PostMapping("/education/exams")
    public ResponseEntity<ExamView> createExam(@AuthenticationPrincipal UserPrincipal user,
                                               @RequestBody ExamRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(learningService.createExam(user.getId(), request));
    }

    @PutMapping("/education/exams/{id}/complete")
    public ExamView toggleExam(@AuthenticationPrincipal UserPrincipal user, @PathVariable String id) {
        return learningService.toggleExam(user.getId(), id);
    }

    @DeleteMapping("/education/exams/{id}")
    public ResponseEntity<Void> deleteExam(@AuthenticationPrincipal UserPrincipal user, @PathVariable String id) {
        learningService.deleteExam(user.getId(), id);
        return ResponseEntity.noContent().build();
    }

    @DeleteMapping("/education/sessions/{id}")
    public ResponseEntity<Void> deleteSession(@AuthenticationPrincipal UserPrincipal user, @PathVariable String id) {
        learningService.deleteSession(user.getId(), id);
        return ResponseEntity.noContent().build();
    }

    @DeleteMapping("/projects/{id}")
    public ResponseEntity<Void> deleteProject(@AuthenticationPrincipal UserPrincipal user, @PathVariable String id) {
        learningService.deleteProject(user.getId(), id);
        return ResponseEntity.noContent().build();
    }
}
