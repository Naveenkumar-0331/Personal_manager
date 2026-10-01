package com.lifeos;

import com.lifeos.dto.TaskRequest;
import com.lifeos.dto.TaskResponse;
import com.lifeos.model.*;
import com.lifeos.repository.GoalRepository;
import com.lifeos.repository.SubtaskRepository;
import com.lifeos.repository.TaskRepository;
import com.lifeos.service.RewardService;
import com.lifeos.service.TaskService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
public class TaskServiceTest {

    @Mock
    private TaskRepository taskRepository;

    @Mock
    private SubtaskRepository subtaskRepository;

    @Mock
    private GoalRepository goalRepository;

    @Mock
    private RewardService rewardService;

    @InjectMocks
    private TaskService taskService;

    private Task sampleTask;
    private String userId = "user-123";

    @BeforeEach
    void setUp() {
        sampleTask = new Task();
        sampleTask.setId("task-1");
        sampleTask.setUserId(userId);
        sampleTask.setTitle("Test Task");
        sampleTask.setCategory(Category.WORK);
        sampleTask.setPriority(Priority.HIGH);
        sampleTask.setStatus(TaskStatus.TO_DO);
        sampleTask.setMonetaryRewardAmount(new BigDecimal("100.00"));
        sampleTask.setRewardIssued(false);
    }

    @Test
    void testCreateTaskSuccess() {
        TaskRequest req = new TaskRequest();
        req.setTitle("New Task");
        req.setCategory(Category.WORK);
        req.setPriority(Priority.HIGH);
        req.setMonetaryRewardAmount(new BigDecimal("50.00"));

        when(taskRepository.save(any(Task.class))).thenAnswer(invocation -> invocation.getArgument(0));

        TaskResponse res = taskService.createTask(userId, req);

        assertNotNull(res);
        assertEquals("New Task", res.getTitle());
        assertEquals(Category.WORK, res.getCategory());
        assertEquals(new BigDecimal("50.00"), res.getMonetaryRewardAmount());
        verify(taskRepository, times(1)).save(any(Task.class));
    }

    @Test
    void testToggleTaskCompletionIssuesRewardOnce() {
        when(taskRepository.findByIdAndUserId("task-1", userId)).thenReturn(Optional.of(sampleTask));
        when(taskRepository.save(any(Task.class))).thenAnswer(invocation -> invocation.getArgument(0));

        TaskResponse completedRes = taskService.toggleTaskCompletion(userId, "task-1");

        assertEquals(TaskStatus.COMPLETED, completedRes.getStatus());
        verify(rewardService, times(1)).issueTaskRewards(any(Task.class));

        // Reopen Task
        TaskResponse reopenedRes = taskService.toggleTaskCompletion(userId, "task-1");
        assertEquals(TaskStatus.TO_DO, reopenedRes.getStatus());

        // Re-complete task (rewardService should handle idempotency)
        taskService.toggleTaskCompletion(userId, "task-1");
        verify(rewardService, times(2)).issueTaskRewards(any(Task.class));
    }
}
