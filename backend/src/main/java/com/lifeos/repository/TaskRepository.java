package com.lifeos.repository;

import com.lifeos.model.Category;
import com.lifeos.model.Priority;
import com.lifeos.model.Task;
import com.lifeos.model.TaskStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

public interface TaskRepository extends JpaRepository<Task, String> {
    List<Task> findByUserIdOrderByDueDateAscScheduledTimeAsc(String userId);

    Optional<Task> findByIdAndUserId(String id, String userId);

    List<Task> findByUserIdAndLinkedGoalId(String userId, String linkedGoalId);

    List<Task> findByUserIdAndDueDate(String userId, LocalDate dueDate);

    @Query("SELECT t FROM Task t WHERE t.userId = :userId AND t.dueDate < :today AND t.status != 'COMPLETED' AND t.status != 'CANCELLED' ORDER BY t.dueDate ASC")
    List<Task> findOverdueTasks(@Param("userId") String userId, @Param("today") LocalDate today);

    @Query("SELECT COUNT(t) FROM Task t WHERE t.userId = :userId AND t.dueDate = :date")
    long countByUserIdAndDueDate(@Param("userId") String userId, @Param("date") LocalDate date);

    @Query("SELECT COUNT(t) FROM Task t WHERE t.userId = :userId AND t.dueDate = :date AND t.status = 'COMPLETED'")
    long countCompletedByUserIdAndDueDate(@Param("userId") String userId, @Param("date") LocalDate date);

    @Query("SELECT COUNT(t) FROM Task t WHERE t.userId = :userId AND t.completedAt >= :start AND t.completedAt <= :end AND t.status = 'COMPLETED'")
    long countCompletedInPeriod(@Param("userId") String userId, @Param("start") LocalDateTime start, @Param("end") LocalDateTime end);

    @Query("SELECT COUNT(t) FROM Task t WHERE t.userId = :userId AND t.dueDate >= :start AND t.dueDate <= :end AND t.status != 'CANCELLED'")
    long countDueInPeriodExcludingCancelled(@Param("userId") String userId, @Param("start") LocalDate start, @Param("end") LocalDate end);

    @Query("SELECT t.category, COUNT(t) FROM Task t WHERE t.userId = :userId AND t.status = 'COMPLETED' GROUP BY t.category")
    List<Object[]> countCompletedByCategory(@Param("userId") String userId);

    List<Task> findByUserIdAndCompletedAtGreaterThanEqualAndStatus(String userId, LocalDateTime fromDate, TaskStatus status);

    void deleteByUserId(String userId);
}
