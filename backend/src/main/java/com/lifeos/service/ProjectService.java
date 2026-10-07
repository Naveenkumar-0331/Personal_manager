package com.lifeos.service;

import com.lifeos.dto.CreateProjectRequest;
import com.lifeos.dto.ProjectDto;
import com.lifeos.exception.ResourceNotFoundException;
import com.lifeos.model.Goal;
import com.lifeos.model.Project;
import com.lifeos.model.Task;
import com.lifeos.model.User;
import com.lifeos.repository.GoalRepository;
import com.lifeos.repository.ProjectRepository;
import com.lifeos.repository.TaskRepository;
import com.lifeos.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ProjectService {

    private final ProjectRepository projectRepository;
    private final TaskRepository taskRepository;
    private final GoalRepository goalRepository;
    private final UserRepository userRepository;

    @Transactional(readOnly = true)
    public List<ProjectDto> getUserProjects(String userId) {
        return projectRepository.findByUserIdOrderByCreatedAtDesc(userId)
                .stream()
                .map(p -> mapToDto(userId, p))
                .collect(Collectors.toList());
    }

    @Transactional
    public ProjectDto createProject(String userId, CreateProjectRequest request) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User", userId));

        Goal linkedGoal = null;
        if (request.getLinkedGoalId() != null) {
            linkedGoal = goalRepository.findById(request.getLinkedGoalId()).orElse(null);
        }

        Project project = Project.builder()
                .user(user)
                .name(request.getName())
                .description(request.getDescription())
                .category(request.getCategory() != null ? request.getCategory() : "PERSONAL")
                .startDate(request.getStartDate())
                .deadline(request.getDeadline())
                .priority(request.getPriority() != null ? request.getPriority() : "MEDIUM")
                .status(request.getStatus() != null ? request.getStatus() : "ACTIVE")
                .linkedGoal(linkedGoal)
                .build();

        Project saved = projectRepository.save(project);
        return mapToDto(userId, saved);
    }

    public ProjectDto mapToDto(String userId, Project p) {
        List<Task> allUserTasks = taskRepository.findByUserIdOrderByDueDateAscScheduledTimeAsc(userId);
        List<Task> projectTasks = allUserTasks.stream()
                .filter(t -> p.getId().equals(t.getProjectId()))
                .collect(Collectors.toList());

        int total = projectTasks.size();
        int completed = (int) projectTasks.stream().filter(t -> t.getStatus().name().equals("COMPLETED")).count();
        double pct = total > 0 ? Math.round((completed / (double) total) * 100.0) : 0.0;

        return ProjectDto.builder()
                .id(p.getId())
                .name(p.getName())
                .description(p.getDescription())
                .category(p.getCategory())
                .startDate(p.getStartDate())
                .deadline(p.getDeadline())
                .priority(p.getPriority())
                .status(p.getStatus())
                .linkedGoalId(p.getLinkedGoal() != null ? p.getLinkedGoal().getId() : null)
                .totalTasks(total)
                .completedTasks(completed)
                .progressPercentage(pct)
                .build();
    }
}
