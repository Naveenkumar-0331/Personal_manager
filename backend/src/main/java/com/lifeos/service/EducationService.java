package com.lifeos.service;

import com.lifeos.dto.CreateStudySessionRequest;
import com.lifeos.dto.EducationSubjectDto;
import com.lifeos.dto.StudySessionDto;
import com.lifeos.exception.ResourceNotFoundException;
import com.lifeos.model.EducationExam;
import com.lifeos.model.EducationSubject;
import com.lifeos.model.StudySession;
import com.lifeos.model.User;
import com.lifeos.repository.EducationExamRepository;
import com.lifeos.repository.EducationSubjectRepository;
import com.lifeos.repository.StudySessionRepository;
import com.lifeos.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class EducationService {

    private final EducationSubjectRepository subjectRepository;
    private final StudySessionRepository studySessionRepository;
    private final EducationExamRepository examRepository;
    private final UserRepository userRepository;

    @Transactional(readOnly = true)
    public List<EducationSubjectDto> getUserSubjects(String userId) {
        return subjectRepository.findByUserIdOrderByPriorityDesc(userId)
                .stream()
                .map(this::mapSubjectToDto)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<StudySessionDto> getUserStudySessions(String userId) {
        return studySessionRepository.findByUserIdOrderByStartTimeDesc(userId)
                .stream()
                .map(this::mapSessionToDto)
                .collect(Collectors.toList());
    }

    @Transactional
    public EducationSubjectDto createSubject(String userId, EducationSubjectDto dto) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User", userId));

        EducationSubject subject = EducationSubject.builder()
                .user(user)
                .name(dto.getName())
                .description(dto.getDescription())
                .category(dto.getCategory() != null ? dto.getCategory() : "ACADEMIC")
                .progress(dto.getProgress() != null ? dto.getProgress() : java.math.BigDecimal.ZERO)
                .priority(dto.getPriority() != null ? dto.getPriority() : "MEDIUM")
                .targetDate(dto.getTargetDate())
                .build();

        return mapSubjectToDto(subjectRepository.save(subject));
    }

    @Transactional
    public StudySessionDto logStudySession(String userId, CreateStudySessionRequest request) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User", userId));

        EducationSubject subject = null;
        if (request.getSubjectId() != null) {
            subject = subjectRepository.findByIdAndUserId(request.getSubjectId(), userId).orElse(null);
        }

        LocalDateTime startTime = request.getStartTime() != null ? request.getStartTime() : LocalDateTime.now();
        int duration = request.getDurationMinutes() != null ? request.getDurationMinutes() : 60;
        LocalDateTime endTime = request.getEndTime() != null ? request.getEndTime() : startTime.plusMinutes(duration);

        StudySession session = StudySession.builder()
                .user(user)
                .subject(subject)
                .startTime(startTime)
                .endTime(endTime)
                .durationMinutes(duration)
                .studyType(request.getStudyType() != null ? request.getStudyType() : "THEORY")
                .notes(request.getNotes())
                .build();

        StudySession saved = studySessionRepository.save(session);
        return mapSessionToDto(saved);
    }

    public EducationSubjectDto mapSubjectToDto(EducationSubject subject) {
        return EducationSubjectDto.builder()
                .id(subject.getId())
                .name(subject.getName())
                .description(subject.getDescription())
                .category(subject.getCategory())
                .progress(subject.getProgress())
                .priority(subject.getPriority())
                .targetDate(subject.getTargetDate())
                .build();
    }

    public StudySessionDto mapSessionToDto(StudySession session) {
        return StudySessionDto.builder()
                .id(session.getId())
                .subjectId(session.getSubject() != null ? session.getSubject().getId() : null)
                .subjectName(session.getSubject() != null ? session.getSubject().getName() : "General Study")
                .courseId(session.getCourse() != null ? session.getCourse().getId() : null)
                .startTime(session.getStartTime())
                .endTime(session.getEndTime())
                .durationMinutes(session.getDurationMinutes())
                .studyType(session.getStudyType())
                .notes(session.getNotes())
                .build();
    }
}
