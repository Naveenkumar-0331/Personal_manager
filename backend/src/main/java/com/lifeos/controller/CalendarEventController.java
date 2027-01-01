package com.lifeos.controller;

import com.lifeos.exception.ResourceNotFoundException;
import com.lifeos.model.CalendarEvent;
import com.lifeos.repository.CalendarEventRepository;
import com.lifeos.security.UserPrincipal;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;

@RestController
@RequestMapping("/api/v1/events")
@RequiredArgsConstructor
public class CalendarEventController {

    public record EventRequest(
            @NotBlank String title,
            @NotNull LocalDate date,
            LocalTime time,
            @NotNull @Pattern(regexp = "REMINDER|EXAM|FUNCTION|DEADLINE|BIRTHDAY") String type,
            String notes,
            boolean repeatsYearly) {}

    private final CalendarEventRepository repository;

    @GetMapping
    public List<CalendarEvent> list(@AuthenticationPrincipal UserPrincipal user) {
        return repository.findByUserIdOrderByDateAsc(user.getId());
    }

    @PostMapping
    public ResponseEntity<CalendarEvent> create(@AuthenticationPrincipal UserPrincipal user,
                                                @Valid @RequestBody EventRequest request) {
        CalendarEvent event = CalendarEvent.builder()
                .userId(user.getId())
                .title(request.title().trim())
                .date(request.date())
                .time(request.time())
                .type(request.type())
                .notes(request.notes())
                .repeatsYearly(request.repeatsYearly())
                .build();
        return ResponseEntity.status(HttpStatus.CREATED).body(repository.save(event));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@AuthenticationPrincipal UserPrincipal user, @PathVariable String id) {
        repository.delete(repository.findByIdAndUserId(id, user.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Reminder", id)));
        return ResponseEntity.noContent().build();
    }
}
