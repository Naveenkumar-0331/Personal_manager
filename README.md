# LifeOS — Personal Productivity & Life Management Mobile Command Center (V1)

**LifeOS** is a mobile-first personal productivity and life management application designed as an individual command center. For V1, LifeOS delivers a complete task and goal management system integrated with an auditable reward wallet ledger and a bucket list wishlist.

---

## 1. System Architecture & Tech Stack

### Mandatory Backend Stack
- **Java 21 LTS** & **Spring Boot 3.4.3 / 3.5.x**
- **Apache Maven 3.9.x**
- **Spring Web** for versioned REST APIs (`/api/v1/*`)
- **Spring Data JPA & Hibernate**
- **PostgreSQL 16** (with **H2 Database** in PostgreSQL compatibility mode for instant zero-config dev/test execution)
- **Spring Security** with **JWT (JSON Web Tokens)** for stateless authentication & user isolation
- **Jakarta Bean Validation** (`@Valid`, `@NotNull`, `@NotBlank`, `@DecimalMin`)
- **Flyway Database Migrations** (`V1__init_schema.sql`)
- **OpenAPI / Swagger UI** via `springdoc-openapi`
- **JUnit 5 & Mockito** for automated unit & integration testing
- **Docker & Docker Compose** for containerized deployment

### Mobile-First Frontend Stack
- **React 18** with **TypeScript 5**
- **Vite 6** with Progressive Web App (PWA) manifest & service worker readiness
- **Tailwind CSS 3.4** custom warm off-white palette (`#FDFBF7`), dark mode support, rounded cards
- **Lucide React** icon set
- **Recharts** for visual productivity trends & category breakdown charts
- **Canvas-Confetti** for task completion and reward celebrations

---

## 2. Project Directory Structure

```
d:/personal management/
├── backend/
│   ├── src/main/java/com/lifeos/
│   │   ├── LifeOsApplication.java
│   │   ├── controller/      # Auth, Task, Goal, Reward, BucketList, Dashboard, Insights, User
│   │   ├── dto/             # Request/Response DTOs & Jakarta Validations
│   │   ├── exception/       # Centralized @RestControllerAdvice & Custom Exceptions
│   │   ├── model/           # JPA Entities & Enums (Task, Goal, RewardTransaction, etc.)
│   │   ├── repository/      # Spring Data JPA Repositories
│   │   ├── security/        # JWT Provider, SecurityConfig, UserPrincipal, AuthFilter
│   │   └── service/         # Transactional Business Logic & Idempotency Rules
│   ├── src/main/resources/
│   │   ├── application.yml
│   │   └── db/migration/V1__init_schema.sql
│   ├── src/test/java/com/lifeos/ # JUnit 5 & Mockito Tests
│   ├── pom.xml
│   └── Dockerfile
├── frontend/
│   ├── src/
│   │   ├── components/      # Layout, Common, Tasks, Goals, Rewards, Bucket, Modals
│   │   ├── context/         # AuthContext, ThemeContext, ToastContext
│   │   ├── pages/           # Today, Tasks, Goals, Rewards, BucketList, Calendar, Insights, Settings
│   │   ├── services/        # API REST Fetch Client with JWT Headers
│   │   ├── types/           # TypeScript Domain Interfaces
│   │   ├── App.tsx
│   │   └── main.tsx
│   ├── index.html
│   ├── package.json
│   ├── vite.config.ts
│   └── Dockerfile
└── docker-compose.yml
```

---

## 3. How to Run LifeOS V1

### Option A: Local Standalone Execution (Fast Dev Mode)

1. **Start Backend (Java 21 & Maven)**
   ```powershell
   cd backend
   mvn spring-boot:run
   ```
   *The backend starts at `http://localhost:8080`. Swagger documentation is available at `http://localhost:8080/swagger-ui.html`.*

2. **Run Backend Tests**
   ```powershell
   cd backend
   mvn test
   ```

3. **Start Frontend (React + Vite)**
   ```powershell
   cd frontend
   npm run dev
   ```
   *Open `http://localhost:5173` in mobile browser or desktop.*

---

### Option B: Docker Compose Deployment (PostgreSQL + Backend + Frontend)

```powershell
docker-compose up --build
```
- **Frontend App**: `http://localhost:3000`
- **Backend API**: `http://localhost:8080`
- **PostgreSQL Database**: `localhost:5432`

---

## 4. REST API Endpoint Specification (`/api/v1`)

| Module | Method | Endpoint | Description |
|---|---|---|---|
| **Auth** | POST | `/api/v1/auth/register` | User registration & JWT token issuance |
| | POST | `/api/v1/auth/login` | User login |
| | GET | `/api/v1/auth/me` | Fetch authenticated user profile & preferences |
| **Tasks** | GET | `/api/v1/tasks` | List tasks (filters: TODAY, UPCOMING, OVERDUE, COMPLETED, search, category, priority) |
| | POST | `/api/v1/tasks` | Create task with rewards, recurrence, subtasks & linked goal |
| | PUT | `/api/v1/tasks/{id}` | Update task |
| | PATCH | `/api/v1/tasks/{id}/complete` | Toggle task completion, trigger reward issuance & goal update |
| | PATCH | `/api/v1/tasks/{id}/postpone` | Postpone task due date |
| | POST | `/api/v1/tasks/{id}/duplicate` | Duplicate task |
| | DELETE | `/api/v1/tasks/{id}` | Delete task |
| **Goals** | GET | `/api/v1/goals` | List goals by horizon (DAILY, WEEKLY, MONTHLY, YEARLY, LIFETIME) |
| | POST | `/api/v1/goals` | Create goal (TASK_BASED or MEASURABLE) |
| | PATCH | `/api/v1/goals/{id}/progress` | Update measurable numeric goal progress |
| | DELETE | `/api/v1/goals/{id}` | Delete goal |
| **Rewards**| GET | `/api/v1/rewards/summary` | Wallet summary (monetary earned, available, redeemed, non-monetary count) |
| | GET | `/api/v1/rewards/transactions` | Auditable reward transaction ledger |
| | POST | `/api/v1/rewards/redeem` | Redeem monetary rewards for treats |
| | POST | `/api/v1/rewards/enjoy/{id}` | Mark non-monetary reward perk as enjoyed |
| | POST | `/api/v1/rewards/adjust` | Manual reward balance adjustment with audit reason |
| | GET/POST | `/api/v1/rewards/targets` | Reward savings targets |
| **Bucket List**| GET/POST | `/api/v1/bucket-list` | Wishlist items CRUD |
| | PATCH | `/api/v1/bucket-list/{id}/purchase` | Mark wishlist item as purchased |
| | GET | `/api/v1/bucket-list/total-pending-cost` | Calculate sum of pending wishlist items |
| **Dashboard**| GET | `/api/v1/dashboard` | Today summary, greeting, progress ring %, overdue tasks, weekly activity |
| **Insights** | GET | `/api/v1/insights` | Completion rates, streaks, category breakdown, 14-day completion trend |
| **User** | PUT | `/api/v1/user/preferences` | Update currency, theme, time zone, daily target |
| | POST | `/api/v1/user/load-sample-data` | Load sample demo data |
| | GET | `/api/v1/user/export` | Download complete user data in JSON format |
| | DELETE | `/api/v1/user/account` | Permanently delete user account and all data |

---

## 5. Verification Matrix against 20 Required Acceptance Tests

1. **User Auth & Isolation**: Verified via `AuthController` & `JwtAuthenticationFilter`. Each query is scoped to `user_id`.
2. **Task CRUD**: Verified via `TaskService` & `TaskController`.
3. **Monetary Rewards**: Verified in `TaskService.createTask` & `RewardService.issueTaskRewards`.
4. **Non-Monetary Rewards**: Verified with name, value, description, emoji support.
5. **Idempotent Rewards**: Verified in `RewardServiceTest` and `RewardService.issueTaskRewards` (`rewardIssued` flag prevents duplicates).
6. **No Duplicate Transactions**: Verified with unique task completion checking.
7. **Task Reopening Rule**: Reopening task sets status to `TO_DO` while keeping transaction history auditable.
8. **Reward Redemption**: Verified in `RewardService.redeemMonetaryReward` with `InsufficientBalanceException` check.
9. **Auditable Ledger**: Reversals & adjustments preserve transaction history.
10. **5 Goal Horizons**: Supported via `GoalHorizon` (Daily, Weekly, Monthly, Yearly, Lifetime).
11. **Linked Task Goal Progress**: `GoalService` calculates progress percentage dynamically from completed linked tasks and milestones.
12. **Measurable Goals**: Numeric `targetValue` & `currentValue` persisted and updateable via `/api/v1/goals/{id}/progress`.
13. **Recurring Tasks**: Next occurrence generated automatically with next due date without duplicating scheduler instances.
14. **Bucket List CRUD**: Wishlist items with status filters, price estimation, and non-deducting purchase tracking.
15. **Real Database Insights**: Empirical database aggregation for trends, streaks, and category breakdowns.
16. **Session Persistence**: Data persisted in PostgreSQL / H2 across sessions and devices.
17. **Strict Server-Side Isolation**: Enforced via Spring Security `UserPrincipal` and user ID repository checks.
18. **Mobile & Desktop Responsiveness**: Tested with Vite build, bottom nav on mobile, sidebar on desktop.
19. **Form Validation**: Handled via `@Valid`, `@NotBlank`, `@NotNull`, and `GlobalExceptionHandler`.
20. **Data Export**: Complete user backup JSON export delivered at `/api/v1/user/export`.
