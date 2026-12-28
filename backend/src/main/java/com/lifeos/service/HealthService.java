package com.lifeos.service;

import com.lifeos.dto.CreateHealthLogRequest;
import com.lifeos.dto.HealthLogDto;
import com.lifeos.exception.ResourceNotFoundException;
import com.lifeos.model.HealthLog;
import com.lifeos.model.User;
import com.lifeos.repository.HealthLogRepository;
import com.lifeos.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class HealthService {

    private final HealthLogRepository healthLogRepository;
    private final UserRepository userRepository;

    @Transactional(readOnly = true)
    public List<HealthLogDto> getHealthLogsByDate(String userId, LocalDate date) {
        List<HealthLog> found = date != null
                ? healthLogRepository.findByUserIdAndLogDateOrderByCreatedAtDesc(userId, date)
                : healthLogRepository.findTop200ByUserIdOrderByLogDateDescCreatedAtDesc(userId);
        return found.stream()
                .map(this::mapToDto)
                .collect(Collectors.toList());
    }

    @Transactional
    public HealthLogDto logHealthActivity(String userId, CreateHealthLogRequest request) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User", userId));

        LocalDate date = request.getLogDate() != null ? request.getLogDate() : LocalDate.now();

        HealthLog log = HealthLog.builder()
                .user(user)
                .logType(request.getLogType())
                .logDate(date)
                .workoutType(request.getWorkoutType())
                .durationMinutes(request.getDurationMinutes())
                .distanceKm(request.getDistanceKm())
                .caloriesBurned(request.getCaloriesBurned())
                .waterMl(request.getWaterMl())
                .sleepStart(request.getSleepStart())
                .sleepEnd(request.getSleepEnd())
                .sleepHours(request.getSleepHours())
                .weightKg(request.getWeightKg())
                .notes(request.getNotes())
                .build();

        HealthLog saved = healthLogRepository.save(log);
        return mapToDto(saved);
    }

    @Transactional
    public void deleteLog(String userId, String logId) {
        HealthLog log = healthLogRepository.findByIdAndUserId(logId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Health log", logId));
        healthLogRepository.delete(log);
    }

    public HealthLogDto mapToDto(HealthLog log) {
        return HealthLogDto.builder()
                .id(log.getId())
                .logType(log.getLogType())
                .logDate(log.getLogDate())
                .workoutType(log.getWorkoutType())
                .durationMinutes(log.getDurationMinutes())
                .distanceKm(log.getDistanceKm())
                .caloriesBurned(log.getCaloriesBurned())
                .waterMl(log.getWaterMl())
                .sleepStart(log.getSleepStart())
                .sleepEnd(log.getSleepEnd())
                .sleepHours(log.getSleepHours())
                .weightKg(log.getWeightKg())
                .notes(log.getNotes())
                .build();
    }
}
