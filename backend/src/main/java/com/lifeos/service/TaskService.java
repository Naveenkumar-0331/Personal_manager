package com.lifeos.service;

import com.lifeos.dto.*;
import com.lifeos.exception.ResourceNotFoundException;
import com.lifeos.model.*;
import com.lifeos.repository.GoalRepository;
import com.lifeos.repository.SubtaskRepository;
import com.lifeos.repository.TaskRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
public class TaskService {

    private final TaskRepository taskRepository;
    private final SubtaskRepository subtaskRepository;
    private final GoalRepository goalRepository;
    private final RewardService rewardService;

    public TaskService(TaskRepository taskRepository,
                       SubtaskRepository subtaskRepository,
                       GoalRepository goalRepository,
                       RewardService rewardService) {
        this.taskRepository = taskRepository;
        this.subtaskRepository = subtaskRepository;
        this.goalRepository = goalRepository;
        this.rewardService = rewardService;
    }

    @Transactional
    public TaskResponse createTask(String userId, TaskRequest request) {
        Task task = new Task();
        task.setId(UUID.randomUUID().toString());
        task.setUserId(userId);
        task.setTitle(request.getTitle());
        task.setDescription(request.getDescription());
        task.setCategory(request.getCategory() != null ? request.getCategory() : Category.PERSONAL);
        task.setPriority(request.getPriority() != null ? request.getPriority() : Priority.MEDIUM);
        task.setDueDate(request.getDueDate());
        task.setStartDate(request.getStartDate());
        task.setScheduledTime(request.getScheduledTime());
        task.setEstimatedDurationMinutes(request.getEstimatedDurationMinutes());
        task.setStatus(request.getStatus() != null ? request.getStatus() : TaskStatus.TO_DO);
        task.setRecurringRule(request.getRecurringRule() != null ? request.getRecurringRule() : RecurringRule.NONE);
        task.setRecurringFrom(request.getRecurringFrom() != null ? request.getRecurringFrom() : RecurringFrom.SCHEDULED_DATE);
        task.setLinkedGoalId(request.getLinkedGoalId());
        task.setProjectId(request.getProjectId());
        task.setRewardIssued(false);

        // Monetary reward
        task.setMonetaryRewardAmount(request.getMonetaryRewardAmount());
        task.setMonetaryRewardCurrency(request.getMonetaryRewardCurrency() != null ? request.getMonetaryRewardCurrency() : "INR");
        task.setMonetaryRewardNote(request.getMonetaryRewardNote());

        // Non-monetary reward
        task.setNonMonetaryRewardName(request.getNonMonetaryRewardName());
        task.setNonMonetaryRewardDescription(request.getNonMonetaryRewardDescription());
        task.setNonMonetaryRewardValue(request.getNonMonetaryRewardValue());
        task.setNonMonetaryRewardEmoji(request.getNonMonetaryRewardEmoji());

        task.setTags(request.getTags());

        if (request.getSubtasks() != null) {
            int pos = 0;
            for (SubtaskDto subDto : request.getSubtasks()) {
                Subtask sub = new Subtask();
                sub.setId(UUID.randomUUID().toString());
                sub.setTask(task);
                sub.setTitle(subDto.getTitle());
                sub.setCompleted(Boolean.TRUE.equals(subDto.getCompleted()));
                sub.setPosition(pos++);
                task.getSubtasks().add(sub);
            }
        }

        Task saved = taskRepository.save(task);

        if (saved.getStatus() == TaskStatus.COMPLETED) {
            saved.setCompletedAt(LocalDateTime.now());
            rewardService.issueTaskRewards(saved);
        }

        return mapTaskToResponse(saved);
    }

    @Transactional(readOnly = true)
    public List<TaskResponse> getTasks(String userId, String filter, Category category, Priority priority, String search) {
        List<Task> tasks = taskRepository.findByUserIdOrderByDueDateAscScheduledTimeAsc(userId);
        LocalDate today = LocalDate.now();

        if (filter != null) {
            switch (filter.toUpperCase()) {
                case "TODAY":
                    tasks = tasks.stream().filter(t -> today.equals(t.getDueDate())).collect(Collectors.toList());
                    break;
                case "UPCOMING":
                    tasks = tasks.stream().filter(t -> t.getDueDate() != null && t.getDueDate().isAfter(today) && t.getStatus() != TaskStatus.COMPLETED).collect(Collectors.toList());
                    break;
                case "OVERDUE":
                    tasks = tasks.stream().filter(t -> t.getDueDate() != null && t.getDueDate().isBefore(today) && t.getStatus() != TaskStatus.COMPLETED && t.getStatus() != TaskStatus.CANCELLED).collect(Collectors.toList());
                    break;
                case "COMPLETED":
                    tasks = tasks.stream().filter(t -> t.getStatus() == TaskStatus.COMPLETED).collect(Collectors.toList());
                    break;
                case "IN_PROGRESS":
                    tasks = tasks.stream().filter(t -> t.getStatus() == TaskStatus.IN_PROGRESS || t.getStatus() == TaskStatus.TO_DO).collect(Collectors.toList());
                    break;
            }
        }

        if (category != null) {
            tasks = tasks.stream().filter(t -> t.getCategory() == category).collect(Collectors.toList());
        }

        if (priority != null) {
            tasks = tasks.stream().filter(t -> t.getPriority() == priority).collect(Collectors.toList());
        }

        if (search != null && !search.trim().isEmpty()) {
            String term = search.toLowerCase().trim();
            tasks = tasks.stream().filter(t ->
                    t.getTitle().toLowerCase().contains(term) ||
                    (t.getDescription() != null && t.getDescription().toLowerCase().contains(term)) ||
                    (t.getTags() != null && t.getTags().toLowerCase().contains(term))
            ).collect(Collectors.toList());
        }

        return tasks.stream().map(this::mapTaskToResponse).collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public TaskResponse getTaskById(String userId, String taskId) {
        Task task = taskRepository.findByIdAndUserId(taskId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Task not found"));
        return mapTaskToResponse(task);
    }

    @Transactional
    public TaskResponse updateTask(String userId, String taskId, TaskRequest request) {
        Task task = taskRepository.findByIdAndUserId(taskId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Task not found"));

        boolean wasCompleted = task.getStatus() == TaskStatus.COMPLETED;

        task.setTitle(request.getTitle());
        task.setDescription(request.getDescription());
        if (request.getCategory() != null) task.setCategory(request.getCategory());
        if (request.getPriority() != null) task.setPriority(request.getPriority());
        task.setDueDate(request.getDueDate());
        task.setStartDate(request.getStartDate());
        task.setScheduledTime(request.getScheduledTime());
        task.setEstimatedDurationMinutes(request.getEstimatedDurationMinutes());
        if (request.getRecurringRule() != null) task.setRecurringRule(request.getRecurringRule());
        if (request.getRecurringFrom() != null) task.setRecurringFrom(request.getRecurringFrom());
        task.setLinkedGoalId(request.getLinkedGoalId());
        if (request.getProjectId() != null) task.setProjectId(request.getProjectId());

        task.setMonetaryRewardAmount(request.getMonetaryRewardAmount());
        if (request.getMonetaryRewardCurrency() != null) task.setMonetaryRewardCurrency(request.getMonetaryRewardCurrency());
        task.setMonetaryRewardNote(request.getMonetaryRewardNote());

        task.setNonMonetaryRewardName(request.getNonMonetaryRewardName());
        task.setNonMonetaryRewardDescription(request.getNonMonetaryRewardDescription());
        task.setNonMonetaryRewardValue(request.getNonMonetaryRewardValue());
        task.setNonMonetaryRewardEmoji(request.getNonMonetaryRewardEmoji());

        task.setTags(request.getTags());

        // Update subtasks
        task.getSubtasks().clear();
        if (request.getSubtasks() != null) {
            int pos = 0;
            for (SubtaskDto subDto : request.getSubtasks()) {
                Subtask sub = new Subtask();
                sub.setId(subDto.getId() != null ? subDto.getId() : UUID.randomUUID().toString());
                sub.setTask(task);
                sub.setTitle(subDto.getTitle());
                sub.setCompleted(Boolean.TRUE.equals(subDto.getCompleted()));
                sub.setPosition(pos++);
                task.getSubtasks().add(sub);
            }
        }

        if (request.getStatus() != null && request.getStatus() != task.getStatus()) {
            task.setStatus(request.getStatus());
            if (request.getStatus() == TaskStatus.COMPLETED && !wasCompleted) {
                task.setCompletedAt(LocalDateTime.now());
                rewardService.issueTaskRewards(task);
                handleRecurringTaskInstance(task);
            }
        }

        Task updated = taskRepository.save(task);
        return mapTaskToResponse(updated);
    }

    @Transactional
    public TaskResponse toggleTaskCompletion(String userId, String taskId) {
        Task task = taskRepository.findByIdAndUserId(taskId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Task not found"));

        if (task.getStatus() == TaskStatus.COMPLETED) {
            // Reopen task
            task.setStatus(TaskStatus.TO_DO);
            task.setCompletedAt(null);
            // Note: rewardIssued remains true to prevent duplicate reward credit upon re-completion
        } else {
            // Complete task
            task.setStatus(TaskStatus.COMPLETED);
            task.setCompletedAt(LocalDateTime.now());
            rewardService.issueTaskRewards(task);
            handleRecurringTaskInstance(task);
        }

        Task saved = taskRepository.save(task);
        return mapTaskToResponse(saved);
    }

    @Transactional
    public TaskResponse postponeTask(String userId, String taskId, int days) {
        Task task = taskRepository.findByIdAndUserId(taskId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Task not found"));

        LocalDate baseDate = task.getDueDate() != null ? task.getDueDate() : LocalDate.now();
        task.setDueDate(baseDate.plusDays(days));

        Task saved = taskRepository.save(task);
        return mapTaskToResponse(saved);
    }

    @Transactional
    public TaskResponse duplicateTask(String userId, String taskId) {
        Task original = taskRepository.findByIdAndUserId(taskId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Task not found"));

        Task copy = new Task();
        copy.setId(UUID.randomUUID().toString());
        copy.setUserId(userId);
        copy.setTitle(original.getTitle() + " (Copy)");
        copy.setDescription(original.getDescription());
        copy.setCategory(original.getCategory());
        copy.setPriority(original.getPriority());
        copy.setDueDate(original.getDueDate());
        copy.setStartDate(original.getStartDate());
        copy.setScheduledTime(original.getScheduledTime());
        copy.setEstimatedDurationMinutes(original.getEstimatedDurationMinutes());
        copy.setStatus(TaskStatus.TO_DO);
        copy.setRecurringRule(original.getRecurringRule());
        copy.setRecurringFrom(original.getRecurringFrom());
        copy.setLinkedGoalId(original.getLinkedGoalId());
        copy.setProjectId(original.getProjectId());
        copy.setRewardIssued(false);

        copy.setMonetaryRewardAmount(original.getMonetaryRewardAmount());
        copy.setMonetaryRewardCurrency(original.getMonetaryRewardCurrency());
        copy.setMonetaryRewardNote(original.getMonetaryRewardNote());

        copy.setNonMonetaryRewardName(original.getNonMonetaryRewardName());
        copy.setNonMonetaryRewardDescription(original.getNonMonetaryRewardDescription());
        copy.setNonMonetaryRewardValue(original.getNonMonetaryRewardValue());
        copy.setNonMonetaryRewardEmoji(original.getNonMonetaryRewardEmoji());
        copy.setTags(original.getTags());

        for (Subtask sub : original.getSubtasks()) {
            Subtask newSub = new Subtask();
            newSub.setId(UUID.randomUUID().toString());
            newSub.setTask(copy);
            newSub.setTitle(sub.getTitle());
            newSub.setCompleted(false);
            newSub.setPosition(sub.getPosition());
            copy.getSubtasks().add(newSub);
        }

        Task saved = taskRepository.save(copy);
        return mapTaskToResponse(saved);
    }

    @Transactional
    public void deleteTask(String userId, String taskId) {
        Task task = taskRepository.findByIdAndUserId(taskId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Task not found"));
        taskRepository.delete(task);
    }

    private void handleRecurringTaskInstance(Task completedTask) {
        if (completedTask.getRecurringRule() == null || completedTask.getRecurringRule() == RecurringRule.NONE) {
            return;
        }

        LocalDate baseDate = (completedTask.getRecurringFrom() == RecurringFrom.COMPLETION_DATE) ?
                LocalDate.now() :
                (completedTask.getDueDate() != null ? completedTask.getDueDate() : LocalDate.now());

        LocalDate nextDueDate = baseDate;
        switch (completedTask.getRecurringRule()) {
            case DAILY:
                nextDueDate = baseDate.plusDays(1);
                break;
            case WEEKLY:
                nextDueDate = baseDate.plusWeeks(1);
                break;
            case MONTHLY:
                nextDueDate = baseDate.plusMonths(1);
                break;
            case CUSTOM:
                nextDueDate = baseDate.plusDays(3); // default custom
                break;
        }

        // Avoid creating duplicate instances if already created for this parent/recurring task
        Task nextTask = new Task();
        nextTask.setId(UUID.randomUUID().toString());
        nextTask.setUserId(completedTask.getUserId());
        nextTask.setTitle(completedTask.getTitle());
        nextTask.setDescription(completedTask.getDescription());
        nextTask.setCategory(completedTask.getCategory());
        nextTask.setPriority(completedTask.getPriority());
        nextTask.setDueDate(nextDueDate);
        nextTask.setStartDate(nextDueDate);
        nextTask.setScheduledTime(completedTask.getScheduledTime());
        nextTask.setEstimatedDurationMinutes(completedTask.getEstimatedDurationMinutes());
        nextTask.setStatus(TaskStatus.TO_DO);
        nextTask.setRecurringRule(completedTask.getRecurringRule());
        nextTask.setRecurringFrom(completedTask.getRecurringFrom());
        nextTask.setLinkedGoalId(completedTask.getLinkedGoalId());
        nextTask.setProjectId(completedTask.getProjectId());
        nextTask.setParentTaskId(completedTask.getId());
        nextTask.setRewardIssued(false);

        nextTask.setMonetaryRewardAmount(completedTask.getMonetaryRewardAmount());
        nextTask.setMonetaryRewardCurrency(completedTask.getMonetaryRewardCurrency());
        nextTask.setMonetaryRewardNote(completedTask.getMonetaryRewardNote());

        nextTask.setNonMonetaryRewardName(completedTask.getNonMonetaryRewardName());
        nextTask.setNonMonetaryRewardDescription(completedTask.getNonMonetaryRewardDescription());
        nextTask.setNonMonetaryRewardValue(completedTask.getNonMonetaryRewardValue());
        nextTask.setNonMonetaryRewardEmoji(completedTask.getNonMonetaryRewardEmoji());
        nextTask.setTags(completedTask.getTags());

        for (Subtask sub : completedTask.getSubtasks()) {
            Subtask newSub = new Subtask();
            newSub.setId(UUID.randomUUID().toString());
            newSub.setTask(nextTask);
            newSub.setTitle(sub.getTitle());
            newSub.setCompleted(false);
            newSub.setPosition(sub.getPosition());
            nextTask.getSubtasks().add(newSub);
        }

        taskRepository.save(nextTask);
    }

    public TaskResponse mapTaskToResponse(Task task) {
        TaskResponse res = new TaskResponse();
        res.setId(task.getId());
        res.setUserId(task.getUserId());
        res.setTitle(task.getTitle());
        res.setDescription(task.getDescription());
        res.setCategory(task.getCategory());
        res.setPriority(task.getPriority());
        res.setDueDate(task.getDueDate());
        res.setStartDate(task.getStartDate());
        res.setScheduledTime(task.getScheduledTime());
        res.setEstimatedDurationMinutes(task.getEstimatedDurationMinutes());
        res.setStatus(task.getStatus());
        res.setRecurringRule(task.getRecurringRule());
        res.setRecurringFrom(task.getRecurringFrom());
        res.setLinkedGoalId(task.getLinkedGoalId());
        res.setProjectId(task.getProjectId());
        res.setParentTaskId(task.getParentTaskId());
        res.setRewardIssued(task.getRewardIssued());

        res.setMonetaryRewardAmount(task.getMonetaryRewardAmount());
        res.setMonetaryRewardCurrency(task.getMonetaryRewardCurrency());
        res.setMonetaryRewardNote(task.getMonetaryRewardNote());

        res.setNonMonetaryRewardName(task.getNonMonetaryRewardName());
        res.setNonMonetaryRewardDescription(task.getNonMonetaryRewardDescription());
        res.setNonMonetaryRewardValue(task.getNonMonetaryRewardValue());
        res.setNonMonetaryRewardEmoji(task.getNonMonetaryRewardEmoji());

        res.setTags(task.getTags());
        res.setCreatedAt(task.getCreatedAt());
        res.setUpdatedAt(task.getUpdatedAt());
        res.setCompletedAt(task.getCompletedAt());

        List<SubtaskDto> subDtos = task.getSubtasks().stream()
                .sorted(Comparator.comparingInt(Subtask::getPosition))
                .map(s -> new SubtaskDto(s.getId(), s.getTitle(), s.getCompleted(), s.getPosition()))
                .collect(Collectors.toList());
        res.setSubtasks(subDtos);

        return res;
    }
}
