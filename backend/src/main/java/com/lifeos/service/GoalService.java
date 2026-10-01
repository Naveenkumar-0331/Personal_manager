package com.lifeos.service;

import com.lifeos.dto.*;
import com.lifeos.exception.ResourceNotFoundException;
import com.lifeos.model.*;
import com.lifeos.repository.GoalMilestoneRepository;
import com.lifeos.repository.GoalRepository;
import com.lifeos.repository.TaskRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
public class GoalService {

    private final GoalRepository goalRepository;
    private final GoalMilestoneRepository milestoneRepository;
    private final TaskRepository taskRepository;

    public GoalService(GoalRepository goalRepository,
                        GoalMilestoneRepository milestoneRepository,
                        TaskRepository taskRepository) {
        this.goalRepository = goalRepository;
        this.milestoneRepository = milestoneRepository;
        this.taskRepository = taskRepository;
    }

    @Transactional
    public GoalResponse createGoal(String userId, GoalRequest request) {
        Goal goal = new Goal();
        goal.setId(UUID.randomUUID().toString());
        goal.setUserId(userId);
        goal.setTitle(request.getTitle());
        goal.setDescription(request.getDescription());
        goal.setMotivation(request.getMotivation());
        goal.setHorizon(request.getHorizon());
        goal.setGoalType(request.getGoalType());
        goal.setStartDate(request.getStartDate());
        goal.setTargetDate(request.getTargetDate());
        goal.setStatus(request.getStatus() != null ? request.getStatus() : GoalStatus.IN_PROGRESS);
        goal.setTargetValue(request.getTargetValue());
        goal.setCurrentValue(request.getCurrentValue() != null ? request.getCurrentValue() : BigDecimal.ZERO);
        goal.setUnit(request.getUnit());
        goal.setCategory(request.getCategory());
        goal.setIcon(request.getIcon());

        if (request.getMilestones() != null) {
            for (GoalMilestoneDto dto : request.getMilestones()) {
                GoalMilestone milestone = new GoalMilestone();
                milestone.setId(UUID.randomUUID().toString());
                milestone.setGoal(goal);
                milestone.setTitle(dto.getTitle());
                milestone.setCompleted(Boolean.TRUE.equals(dto.getCompleted()));
                milestone.setTargetDate(dto.getTargetDate());
                goal.getMilestones().add(milestone);
            }
        }

        Goal saved = goalRepository.save(goal);
        return mapGoalToResponse(saved);
    }

    @Transactional(readOnly = true)
    public List<GoalResponse> getGoals(String userId, GoalHorizon horizon) {
        List<Goal> goals = (horizon != null) ?
                goalRepository.findByUserIdAndHorizon(userId, horizon) :
                goalRepository.findByUserId(userId);

        return goals.stream().map(this::mapGoalToResponse).collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public GoalResponse getGoalById(String userId, String goalId) {
        Goal goal = goalRepository.findByIdAndUserId(goalId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Goal not found"));
        return mapGoalToResponse(goal);
    }

    @Transactional
    public GoalResponse updateGoal(String userId, String goalId, GoalRequest request) {
        Goal goal = goalRepository.findByIdAndUserId(goalId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Goal not found"));

        goal.setTitle(request.getTitle());
        goal.setDescription(request.getDescription());
        goal.setMotivation(request.getMotivation());
        goal.setHorizon(request.getHorizon());
        goal.setGoalType(request.getGoalType());
        goal.setStartDate(request.getStartDate());
        goal.setTargetDate(request.getTargetDate());
        if (request.getStatus() != null) goal.setStatus(request.getStatus());
        goal.setTargetValue(request.getTargetValue());
        if (request.getCurrentValue() != null) goal.setCurrentValue(request.getCurrentValue());
        goal.setUnit(request.getUnit());
        goal.setCategory(request.getCategory());
        goal.setIcon(request.getIcon());

        // Update milestones
        goal.getMilestones().clear();
        if (request.getMilestones() != null) {
            for (GoalMilestoneDto dto : request.getMilestones()) {
                GoalMilestone milestone = new GoalMilestone();
                milestone.setId(dto.getId() != null ? dto.getId() : UUID.randomUUID().toString());
                milestone.setGoal(goal);
                milestone.setTitle(dto.getTitle());
                milestone.setCompleted(Boolean.TRUE.equals(dto.getCompleted()));
                milestone.setTargetDate(dto.getTargetDate());
                goal.getMilestones().add(milestone);
            }
        }

        Goal updated = goalRepository.save(goal);
        return mapGoalToResponse(updated);
    }

    @Transactional
    public GoalResponse updateMeasurableProgress(String userId, String goalId, BigDecimal currentValue) {
        Goal goal = goalRepository.findByIdAndUserId(goalId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Goal not found"));

        goal.setCurrentValue(currentValue);
        if (goal.getTargetValue() != null && currentValue.compareTo(goal.getTargetValue()) >= 0) {
            goal.setStatus(GoalStatus.COMPLETED);
        }

        Goal updated = goalRepository.save(goal);
        return mapGoalToResponse(updated);
    }

    @Transactional
    public void deleteGoal(String userId, String goalId) {
        Goal goal = goalRepository.findByIdAndUserId(goalId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Goal not found"));

        // Unlink tasks
        List<Task> linkedTasks = taskRepository.findByUserIdAndLinkedGoalId(userId, goalId);
        for (Task t : linkedTasks) {
            t.setLinkedGoalId(null);
            taskRepository.save(t);
        }

        goalRepository.delete(goal);
    }

    public GoalResponse mapGoalToResponse(Goal goal) {
        GoalResponse res = new GoalResponse();
        res.setId(goal.getId());
        res.setUserId(goal.getUserId());
        res.setTitle(goal.getTitle());
        res.setDescription(goal.getDescription());
        res.setMotivation(goal.getMotivation());
        res.setHorizon(goal.getHorizon());
        res.setGoalType(goal.getGoalType());
        res.setStartDate(goal.getStartDate());
        res.setTargetDate(goal.getTargetDate());
        res.setStatus(goal.getStatus());
        res.setTargetValue(goal.getTargetValue());
        res.setCurrentValue(goal.getCurrentValue());
        res.setUnit(goal.getUnit());
        res.setCategory(goal.getCategory());
        res.setIcon(goal.getIcon());
        res.setCreatedAt(goal.getCreatedAt());
        res.setUpdatedAt(goal.getUpdatedAt());

        // Map milestones
        List<GoalMilestoneDto> milestoneDtos = goal.getMilestones().stream()
                .map(m -> new GoalMilestoneDto(m.getId(), m.getTitle(), m.getCompleted(), m.getTargetDate()))
                .collect(Collectors.toList());
        res.setMilestones(milestoneDtos);

        // Fetch linked tasks
        List<Task> linkedTasks = taskRepository.findByUserIdAndLinkedGoalId(goal.getUserId(), goal.getId());
        List<TaskResponse> taskResponses = linkedTasks.stream().map(this::mapTaskToSimpleResponse).collect(Collectors.toList());
        res.setLinkedTasks(taskResponses);

        // Calculate progress percentage & explanation
        if (goal.getGoalType() == GoalType.MEASURABLE) {
            if (goal.getTargetValue() != null && goal.getTargetValue().compareTo(BigDecimal.ZERO) > 0) {
                BigDecimal curr = goal.getCurrentValue() != null ? goal.getCurrentValue() : BigDecimal.ZERO;
                double pct = Math.min(100.0, curr.doubleValue() / goal.getTargetValue().doubleValue() * 100.0);
                res.setCalculatedProgress(Math.round(pct * 10.0) / 10.0);
                res.setProgressExplanation(curr + " / " + goal.getTargetValue() + " " + (goal.getUnit() != null ? goal.getUnit() : ""));
            } else {
                res.setCalculatedProgress(0.0);
                res.setProgressExplanation("No target defined");
            }
        } else {
            // Task-based goal calculation: combining linked tasks and milestones
            long totalItems = linkedTasks.size() + milestoneDtos.size();
            if (totalItems > 0) {
                long completedTasks = linkedTasks.stream().filter(t -> t.getStatus() == TaskStatus.COMPLETED).count();
                long completedMilestones = milestoneDtos.stream().filter(m -> Boolean.TRUE.equals(m.getCompleted())).count();
                long totalCompleted = completedTasks + completedMilestones;
                double pct = (double) totalCompleted / totalItems * 100.0;
                res.setCalculatedProgress(Math.round(pct * 10.0) / 10.0);
                res.setProgressExplanation(totalCompleted + " of " + totalItems + " completed (" + completedTasks + " tasks, " + completedMilestones + " milestones)");
            } else {
                res.setCalculatedProgress(0.0);
                res.setProgressExplanation("0 linked tasks or milestones");
            }
        }

        return res;
    }

    private TaskResponse mapTaskToSimpleResponse(Task task) {
        TaskResponse res = new TaskResponse();
        res.setId(task.getId());
        res.setTitle(task.getTitle());
        res.setStatus(task.getStatus());
        res.setCategory(task.getCategory());
        res.setPriority(task.getPriority());
        res.setDueDate(task.getDueDate());
        return res;
    }
}
