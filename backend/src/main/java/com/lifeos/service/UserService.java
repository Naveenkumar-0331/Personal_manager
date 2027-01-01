package com.lifeos.service;

import com.lifeos.dto.*;
import com.lifeos.exception.ResourceNotFoundException;
import com.lifeos.model.*;
import com.lifeos.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@Service
public class UserService {

    private final UserRepository userRepository;
    private final UserPreferenceRepository preferenceRepository;
    private final TaskRepository taskRepository;
    private final GoalRepository goalRepository;
    private final RewardTransactionRepository rewardTransactionRepository;
    private final RewardTargetRepository rewardTargetRepository;
    private final BucketListItemRepository bucketListItemRepository;
    private final TaskService taskService;
    private final GoalService goalService;
    private final BucketListService bucketListService;
    private final RewardService rewardService;

    @org.springframework.beans.factory.annotation.Autowired
    private HabitService habitService;
    @org.springframework.beans.factory.annotation.Autowired
    private HealthService healthService;
    @org.springframework.beans.factory.annotation.Autowired
    private EducationService educationService;
    @org.springframework.beans.factory.annotation.Autowired
    private LearningService learningService;
    @org.springframework.beans.factory.annotation.Autowired
    private ProjectService projectService;
    @org.springframework.beans.factory.annotation.Autowired
    private ReviewService reviewService;
    @org.springframework.beans.factory.annotation.Autowired
    private com.lifeos.finance.service.FinancialAccountService financialAccountService;
    @org.springframework.beans.factory.annotation.Autowired
    private com.lifeos.finance.service.FinancialTransactionService financialTransactionService;
    @org.springframework.beans.factory.annotation.Autowired
    private com.lifeos.finance.service.FinancialBudgetService financialBudgetService;
    @org.springframework.beans.factory.annotation.Autowired
    private com.lifeos.finance.service.InvestmentService investmentService;

    @org.springframework.beans.factory.annotation.Autowired
    private com.lifeos.repository.CalendarEventRepository calendarEventRepository;

    public UserService(UserRepository userRepository,
                       UserPreferenceRepository preferenceRepository,
                       TaskRepository taskRepository,
                       GoalRepository goalRepository,
                       RewardTransactionRepository rewardTransactionRepository,
                       RewardTargetRepository rewardTargetRepository,
                       BucketListItemRepository bucketListItemRepository,
                       TaskService taskService,
                       GoalService goalService,
                       BucketListService bucketListService,
                       RewardService rewardService) {
        this.userRepository = userRepository;
        this.preferenceRepository = preferenceRepository;
        this.taskRepository = taskRepository;
        this.goalRepository = goalRepository;
        this.rewardTransactionRepository = rewardTransactionRepository;
        this.rewardTargetRepository = rewardTargetRepository;
        this.bucketListItemRepository = bucketListItemRepository;
        this.taskService = taskService;
        this.goalService = goalService;
        this.bucketListService = bucketListService;
        this.rewardService = rewardService;
    }

    @Transactional
    public UserPreferenceDto updatePreferences(String userId, UserPreferenceDto request) {
        UserPreference pref = preferenceRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User preference not found"));

        if (request.getTimeZone() != null) pref.setTimeZone(request.getTimeZone());
        if (request.getPreferredCurrency() != null) pref.setPreferredCurrency(request.getPreferredCurrency());
        if (request.getWeekStart() != null) pref.setWeekStart(request.getWeekStart());
        if (request.getTheme() != null) pref.setTheme(request.getTheme());
        if (request.getDailyProductivityTarget() != null) pref.setDailyProductivityTarget(request.getDailyProductivityTarget());

        UserPreference saved = preferenceRepository.save(pref);
        return new UserPreferenceDto(
                saved.getTimeZone(),
                saved.getPreferredCurrency(),
                saved.getWeekStart(),
                saved.getTheme(),
                saved.getDailyProductivityTarget()
        );
    }

    @Transactional
    public void loadSampleData(String userId) {
        // Create Sample Goal
        GoalRequest gReq = new GoalRequest();
        gReq.setTitle("Master Full-Stack Web Development");
        gReq.setDescription("Build modern web applications with Spring Boot & React");
        gReq.setMotivation("Advance my software engineering career and build impactful tools");
        gReq.setHorizon(GoalHorizon.YEARLY);
        gReq.setGoalType(GoalType.TASK_BASED);
        gReq.setStartDate(LocalDate.now());
        gReq.setCategory(Category.STUDY);
        GoalResponse sampleGoal = goalService.createGoal(userId, gReq);

        // Create Sample Tasks with Rewards
        TaskRequest t1 = new TaskRequest();
        t1.setTitle("Complete React Router & State Management Module");
        t1.setDescription("Review Redux Toolkit & React Query concepts");
        t1.setCategory(Category.STUDY);
        t1.setPriority(Priority.HIGH);
        t1.setDueDate(LocalDate.now());
        t1.setEstimatedDurationMinutes(45);
        t1.setLinkedGoalId(sampleGoal.getId());
        t1.setMonetaryRewardAmount(new BigDecimal("250.00"));
        t1.setMonetaryRewardNote("Reward for deep learning session");
        t1.setNonMonetaryRewardName("1 Hour of Gaming");
        t1.setNonMonetaryRewardEmoji("🎮");
        taskService.createTask(userId, t1);

        TaskRequest t2 = new TaskRequest();
        t2.setTitle("Morning 30-Minute Workout");
        t2.setCategory(Category.HEALTH);
        t2.setPriority(Priority.MEDIUM);
        t2.setDueDate(LocalDate.now());
        t2.setRecurringRule(RecurringRule.DAILY);
        t2.setMonetaryRewardAmount(new BigDecimal("100.00"));
        taskService.createTask(userId, t2);

        // Create Sample Reward Target
        RewardTargetRequest rtReq = new RewardTargetRequest();
        rtReq.setTitle("Save ₹2,000 for Noise-Cancelling Headphones");
        rtReq.setTargetType(RewardTargetType.MONETARY_SAVINGS);
        rtReq.setTargetAmount(new BigDecimal("2000.00"));
        rewardService.createTarget(userId, rtReq);

        // Create Sample Bucket List Item
        BucketListItemRequest bReq = new BucketListItemRequest();
        bReq.setName("Sony Wireless Noise Cancelling Headphones");
        bReq.setDescription("Premium wireless headphones for deep focus work sessions");
        bReq.setCategory(Category.PERSONAL);
        bReq.setEstimatedPrice(new BigDecimal("12990.00"));
        bReq.setPriority(Priority.HIGH);
        bReq.setLinkedGoalId(sampleGoal.getId());
        bucketListService.createItem(userId, bReq);
    }

    @Transactional(readOnly = true)
    public Map<String, Object> exportUserData(String userId) {
        Map<String, Object> export = new HashMap<>();

        User user = userRepository.findById(userId).orElseThrow(() -> new ResourceNotFoundException("User not found"));
        export.put("profile", Map.of("email", user.getEmail(), "fullName", user.getFullName(), "createdAt", user.getCreatedAt()));

        UserPreference pref = user.getUserPreference();
        if (pref != null) {
            export.put("preferences", new UserPreferenceDto(pref.getTimeZone(), pref.getPreferredCurrency(), pref.getWeekStart(), pref.getTheme(), pref.getDailyProductivityTarget()));
        }

        export.put("tasks", taskService.getTasks(userId, "ALL", null, null, null));
        export.put("goals", goalService.getGoals(userId, null));
        export.put("rewardSummary", rewardService.getWalletSummary(userId));
        export.put("bucketList", bucketListService.getItems(userId, null));
        export.put("reminders", calendarEventRepository.findByUserIdOrderByDateAsc(userId));
        export.put("habits", habitService.getUserHabits(userId));
        export.put("healthLogs", healthService.getHealthLogsByDate(userId, null));
        export.put("studySessions", educationService.getUserStudySessions(userId));
        export.put("courses", learningService.getCourses(userId));
        export.put("exams", learningService.getExams(userId));
        export.put("projects", projectService.getUserProjects(userId));
        export.put("reviews", reviewService.getUserReviews(userId));
        export.put("accounts", financialAccountService.getUserAccounts(userId));
        export.put("transactions", financialTransactionService.getUserTransactions(userId));
        export.put("budgets", financialBudgetService.getUserBudgets(userId));
        export.put("holdings", investmentService.getUserHoldings(userId));

        return export;
    }

    @Transactional
    public void deleteAccount(String userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        taskRepository.deleteByUserId(userId);
        goalRepository.deleteByUserId(userId);
        rewardTransactionRepository.deleteByUserId(userId);
        rewardTargetRepository.deleteByUserId(userId);
        bucketListItemRepository.deleteByUserId(userId);
        userRepository.delete(user);
    }
}
