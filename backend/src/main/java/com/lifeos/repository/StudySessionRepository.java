package com.lifeos.repository;

import com.lifeos.model.StudySession;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface StudySessionRepository extends JpaRepository<StudySession, String> {
    List<StudySession> findByUserIdOrderByStartTimeDesc(String userId);
    List<StudySession> findByUserIdAndStartTimeBetweenOrderByStartTimeDesc(String userId, LocalDateTime start, LocalDateTime end);

    @Query("SELECT COALESCE(SUM(s.durationMinutes), 0) FROM StudySession s WHERE s.user.id = :userId AND s.startTime BETWEEN :start AND :end")
    int getTotalStudyMinutesByDateRange(@Param("userId") String userId, @Param("start") LocalDateTime start, @Param("end") LocalDateTime end);
}
