package com.lifeos.service;

import com.lifeos.dto.CreateHabitRequest;
import com.lifeos.dto.HabitDto;
import com.lifeos.dto.HabitLogDto;
import com.lifeos.exception.ResourceNotFoundException;
import com.lifeos.model.Habit;
import com.lifeos.model.HabitLog;
import com.lifeos.model.User;
import com.lifeos.repository.HabitLogRepository;
import com.lifeos.repository.HabitRepository;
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
public class HabitService {

    private final HabitRepository habitRepository;
    private final HabitLogRepository habitLogRepository;
    private final UserRepository userRepository;

    @Transactional(readOnly = true)
    public List<HabitDto> getUserHabits(String userId) {
        return habitRepository.findByUserIdOrderByCreatedAtDesc(userId)
                .stream()
                .map(habit -> mapToDto(userId, habit))
                .collect(Collectors.toList());
    }

    @Transactional
    public HabitDto createHabit(String userId, CreateHabitRequest request) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User", userId));

        Habit habit = Habit.builder()
                .user(user)
                .name(request.getName())
                .description(request.getDescription())
                .icon(request.getIcon())
                .category(request.getCategory() != null ? request.getCategory() : "PERSONAL")
                .frequency(request.getFrequency() != null ? request.getFrequency() : "DAILY")
                .startDate(request.getStartDate() != null ? request.getStartDate() : LocalDate.now())
                .targetPerPeriod(request.getTargetPerPeriod() > 0 ? request.getTargetPerPeriod() : 1)
                .status("ACTIVE")
                .build();

        Habit saved = habitRepository.save(habit);
        return mapToDto(userId, saved);
    }

    @Transactional
    public HabitDto toggleHabitCompletion(String userId, String habitId, LocalDate date) {
        Habit habit = habitRepository.findByIdAndUserId(habitId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Habit", habitId));

        LocalDate targetDate = date != null ? date : LocalDate.now();
        Optional<HabitLog> existingLog = habitLogRepository.findByHabitIdAndLogDate(habitId, targetDate);

        if (existingLog.isPresent()) {
            HabitLog log = existingLog.get();
            log.setCompleted(!log.isCompleted());
            habitLogRepository.save(log);
        } else {
            HabitLog newLog = HabitLog.builder()
                    .habit(habit)
                    .user(habit.getUser())
                    .logDate(targetDate)
                    .completed(true)
                    .build();
            habitLogRepository.save(newLog);
        }

        return mapToDto(userId, habit);
    }

    @Transactional
    public HabitDto toggleHabitStatus(String userId, String habitId, String status) {
        Habit habit = habitRepository.findByIdAndUserId(habitId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Habit", habitId));
        habit.setStatus(status);
        return mapToDto(userId, habitRepository.save(habit));
    }

    @Transactional
    public void deleteHabit(String userId, String habitId) {
        Habit habit = habitRepository.findByIdAndUserId(habitId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Habit", habitId));
        habitLogRepository.deleteAll(habitLogRepository.findByHabitIdOrderByLogDateDesc(habitId));
        habitRepository.delete(habit);
    }

    public HabitDto mapToDto(String userId, Habit habit) {
        List<HabitLog> logs = habitLogRepository.findByHabitIdOrderByLogDateDesc(habit.getId());
        LocalDate today = LocalDate.now();

        boolean completedToday = logs.stream().anyMatch(l -> l.getLogDate().equals(today) && l.isCompleted());

        java.util.Set<LocalDate> done = logs.stream()
                .filter(HabitLog::isCompleted)
                .map(HabitLog::getLogDate)
                .collect(Collectors.toSet());

        // Current streak: today counts once done; until then yesterday's streak is kept
        int currentStreak = 0;
        LocalDate checkDate = completedToday ? today : today.minusDays(1);
        while (done.contains(checkDate)) {
            currentStreak++;
            checkDate = checkDate.minusDays(1);
        }

        // Best streak: longest run of consecutive completed days
        int bestStreak = 0;
        for (LocalDate day : done) {
            if (done.contains(day.minusDays(1))) continue;
            int run = 1;
            while (done.contains(day.plusDays(run))) run++;
            bestStreak = Math.max(bestStreak, run);
        }

        // Calculate completion rate over last 30 days
        LocalDate thirtyDaysAgo = today.minusDays(30);
        long completedLast30Days = logs.stream()
                .filter(l -> !l.getLogDate().isBefore(thirtyDaysAgo) && l.isCompleted())
                .count();
        double rate = Math.round((completedLast30Days / 30.0) * 100.0);

        List<HabitLogDto> logDtos = logs.stream().limit(30).map(l -> HabitLogDto.builder()
                .id(l.getId())
                .habitId(l.getHabit().getId())
                .logDate(l.getLogDate())
                .completed(l.isCompleted())
                .notes(l.getNotes())
                .build()).collect(Collectors.toList());

        return HabitDto.builder()
                .id(habit.getId())
                .name(habit.getName())
                .description(habit.getDescription())
                .icon(habit.getIcon())
                .category(habit.getCategory())
                .frequency(habit.getFrequency())
                .startDate(habit.getStartDate())
                .targetPerPeriod(habit.getTargetPerPeriod())
                .status(habit.getStatus())
                .currentStreak(currentStreak)
                .bestStreak(bestStreak)
                .completionRate(rate)
                .completedToday(completedToday)
                .recentLogs(logDtos)
                .build();
    }
}
