package com.lifeos.controller;

import com.lifeos.dto.TaskRequest;
import com.lifeos.dto.TaskResponse;
import com.lifeos.model.Category;
import com.lifeos.model.Priority;
import com.lifeos.security.UserPrincipal;
import com.lifeos.service.TaskService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/tasks")
public class TaskController {

    private final TaskService taskService;

    public TaskController(TaskService taskService) {
        this.taskService = taskService;
    }

    @PostMapping
    public ResponseEntity<TaskResponse> createTask(
            @AuthenticationPrincipal UserPrincipal userPrincipal,
            @Valid @RequestBody TaskRequest request) {
        return ResponseEntity.ok(taskService.createTask(userPrincipal.getId(), request));
    }

    @GetMapping
    public ResponseEntity<List<TaskResponse>> getTasks(
            @AuthenticationPrincipal UserPrincipal userPrincipal,
            @RequestParam(required = false) String filter,
            @RequestParam(required = false) Category category,
            @RequestParam(required = false) Priority priority,
            @RequestParam(required = false) String search) {
        return ResponseEntity.ok(taskService.getTasks(userPrincipal.getId(), filter, category, priority, search));
    }

    @GetMapping("/{id}")
    public ResponseEntity<TaskResponse> getTaskById(
            @AuthenticationPrincipal UserPrincipal userPrincipal,
            @PathVariable String id) {
        return ResponseEntity.ok(taskService.getTaskById(userPrincipal.getId(), id));
    }

    @PutMapping("/{id}")
    public ResponseEntity<TaskResponse> updateTask(
            @AuthenticationPrincipal UserPrincipal userPrincipal,
            @PathVariable String id,
            @Valid @RequestBody TaskRequest request) {
        return ResponseEntity.ok(taskService.updateTask(userPrincipal.getId(), id, request));
    }

    @PatchMapping("/{id}/complete")
    public ResponseEntity<TaskResponse> toggleCompletion(
            @AuthenticationPrincipal UserPrincipal userPrincipal,
            @PathVariable String id) {
        return ResponseEntity.ok(taskService.toggleTaskCompletion(userPrincipal.getId(), id));
    }

    @PatchMapping("/{id}/postpone")
    public ResponseEntity<TaskResponse> postponeTask(
            @AuthenticationPrincipal UserPrincipal userPrincipal,
            @PathVariable String id,
            @RequestParam(defaultValue = "1") int days) {
        return ResponseEntity.ok(taskService.postponeTask(userPrincipal.getId(), id, days));
    }

    @PostMapping("/{id}/duplicate")
    public ResponseEntity<TaskResponse> duplicateTask(
            @AuthenticationPrincipal UserPrincipal userPrincipal,
            @PathVariable String id) {
        return ResponseEntity.ok(taskService.duplicateTask(userPrincipal.getId(), id));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteTask(
            @AuthenticationPrincipal UserPrincipal userPrincipal,
            @PathVariable String id) {
        taskService.deleteTask(userPrincipal.getId(), id);
        return ResponseEntity.noContent().build();
    }
}
