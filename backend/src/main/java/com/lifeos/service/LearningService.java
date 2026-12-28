package com.lifeos.service;

import com.lifeos.exception.BadRequestException;
import com.lifeos.exception.ResourceNotFoundException;
import com.lifeos.model.EducationCourse;
import com.lifeos.model.EducationExam;
import com.lifeos.model.User;
import com.lifeos.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

/** Courses and exams, plus owner-checked deletes for study sessions and projects. */
@Service
@RequiredArgsConstructor
public class LearningService {

    public record CourseRequest(String title, String provider) {}
    public record CourseView(String id, String title, String provider, int progress, String status) {}
    public record ExamRequest(String title, LocalDate examDate, String notes) {}
    public record ExamView(String id, String title, LocalDate examDate, String notes, boolean isCompleted) {}

    private final EducationCourseRepository courseRepository;
    private final EducationExamRepository examRepository;
    private final StudySessionRepository sessionRepository;
    private final ProjectRepository projectRepository;
    private final UserRepository userRepository;

    @Transactional(readOnly = true)
    public List<CourseView> getCourses(String userId) {
        return courseRepository.findByUserIdOrderByCreatedAtDesc(userId).stream().map(this::view).toList();
    }

    @Transactional
    public CourseView createCourse(String userId, CourseRequest request) {
        requireText(request.title(), "Course title");
        EducationCourse course = EducationCourse.builder()
                .user(user(userId))
                .courseName(request.title().trim())
                .provider(request.provider())
                .progress(BigDecimal.ZERO)
                .build();
        return view(courseRepository.save(course));
    }

    @Transactional
    public CourseView updateProgress(String userId, String id, int progress) {
        EducationCourse course = course(userId, id);
        course.setProgress(BigDecimal.valueOf(Math.max(0, Math.min(100, progress))));
        return view(courseRepository.save(course));
    }

    @Transactional
    public void deleteCourse(String userId, String id) {
        courseRepository.delete(course(userId, id));
    }

    @Transactional(readOnly = true)
    public List<ExamView> getExams(String userId) {
        return examRepository.findByUserIdOrderByExamDateAsc(userId).stream().map(this::view).toList();
    }

    @Transactional
    public ExamView createExam(String userId, ExamRequest request) {
        requireText(request.title(), "Exam title");
        if (request.examDate() == null) {
            throw new BadRequestException("Exam date is required");
        }
        EducationExam exam = EducationExam.builder()
                .user(user(userId))
                .examName(request.title().trim())
                .examDate(request.examDate())
                .notes(request.notes())
                .status("UPCOMING")
                .build();
        return view(examRepository.save(exam));
    }

    @Transactional
    public ExamView toggleExam(String userId, String id) {
        EducationExam exam = exam(userId, id);
        exam.setStatus("COMPLETED".equals(exam.getStatus()) ? "UPCOMING" : "COMPLETED");
        return view(examRepository.save(exam));
    }

    @Transactional
    public void deleteExam(String userId, String id) {
        examRepository.delete(exam(userId, id));
    }

    @Transactional
    public void deleteSession(String userId, String id) {
        sessionRepository.delete(sessionRepository.findById(id)
                .filter(s -> s.getUser().getId().equals(userId))
                .orElseThrow(() -> new ResourceNotFoundException("Study session", id)));
    }

    @Transactional
    public void deleteProject(String userId, String id) {
        projectRepository.delete(projectRepository.findByIdAndUserId(id, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Project", id)));
    }

    private User user(String userId) {
        return userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User", userId));
    }

    private EducationCourse course(String userId, String id) {
        return courseRepository.findById(id)
                .filter(c -> c.getUser().getId().equals(userId))
                .orElseThrow(() -> new ResourceNotFoundException("Course", id));
    }

    private EducationExam exam(String userId, String id) {
        return examRepository.findById(id)
                .filter(e -> e.getUser().getId().equals(userId))
                .orElseThrow(() -> new ResourceNotFoundException("Exam", id));
    }

    private static void requireText(String value, String label) {
        if (value == null || value.isBlank()) {
            throw new BadRequestException(label + " is required");
        }
    }

    private CourseView view(EducationCourse c) {
        int progress = c.getProgress() != null ? c.getProgress().intValue() : 0;
        String status = progress >= 100 ? "COMPLETED" : progress > 0 ? "IN_PROGRESS" : "NOT_STARTED";
        return new CourseView(c.getId(), c.getCourseName(), c.getProvider(), progress, status);
    }

    private ExamView view(EducationExam e) {
        return new ExamView(e.getId(), e.getExamName(), e.getExamDate(), e.getNotes(), "COMPLETED".equals(e.getStatus()));
    }
}
