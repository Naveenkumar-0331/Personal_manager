package com.lifeos.repository;

import com.lifeos.model.CalendarEvent;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface CalendarEventRepository extends JpaRepository<CalendarEvent, String> {
    List<CalendarEvent> findByUserIdOrderByDateAsc(String userId);
    Optional<CalendarEvent> findByIdAndUserId(String id, String userId);
}
