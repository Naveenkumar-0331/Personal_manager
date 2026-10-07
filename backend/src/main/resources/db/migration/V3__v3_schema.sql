-- LifeOS V3 — Complete Personal Life Management Schema

-- 1. Habits Table
CREATE TABLE habits (
    id VARCHAR(36) PRIMARY KEY,
    user_id VARCHAR(36) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    icon VARCHAR(50),
    category VARCHAR(50) NOT NULL DEFAULT 'PERSONAL',
    frequency VARCHAR(30) NOT NULL DEFAULT 'DAILY',
    start_date DATE NOT NULL,
    target_per_period INT NOT NULL DEFAULT 1,
    status VARCHAR(30) NOT NULL DEFAULT 'ACTIVE',
    created_at TIMESTAMP NOT NULL,
    updated_at TIMESTAMP NOT NULL
);

-- Habit Logs Table
CREATE TABLE habit_logs (
    id VARCHAR(36) PRIMARY KEY,
    habit_id VARCHAR(36) NOT NULL REFERENCES habits(id) ON DELETE CASCADE,
    user_id VARCHAR(36) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    log_date DATE NOT NULL,
    completed BOOLEAN NOT NULL DEFAULT TRUE,
    log_value DECIMAL(19,4),
    notes TEXT,
    created_at TIMESTAMP NOT NULL,
    CONSTRAINT uk_habit_log_date UNIQUE (habit_id, log_date)
);

-- 2. Health & Wellness Logs Table
CREATE TABLE health_logs (
    id VARCHAR(36) PRIMARY KEY,
    user_id VARCHAR(36) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    log_type VARCHAR(30) NOT NULL, -- EXERCISE, WATER, SLEEP, WEIGHT
    log_date DATE NOT NULL,
    workout_type VARCHAR(50), -- WALKING, RUNNING, GYM, YOGA, CYCLING, HOME_WORKOUT
    duration_minutes INT,
    distance_km DECIMAL(10,2),
    calories_burned INT,
    water_ml INT,
    sleep_start TIMESTAMP,
    sleep_end TIMESTAMP,
    sleep_hours DECIMAL(4,2),
    weight_kg DECIMAL(5,2),
    notes TEXT,
    created_at TIMESTAMP NOT NULL
);

-- Wellness Goals Table
CREATE TABLE wellness_goals (
    id VARCHAR(36) PRIMARY KEY,
    user_id VARCHAR(36) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    metric_type VARCHAR(30) NOT NULL, -- EXERCISE_PER_WEEK, STEPS_PER_DAY, SLEEP_HOURS, WATER_LITERS
    target_value DECIMAL(10,2) NOT NULL,
    status VARCHAR(30) NOT NULL DEFAULT 'ACTIVE',
    created_at TIMESTAMP NOT NULL,
    updated_at TIMESTAMP NOT NULL
);

-- 3. Education Subjects Table
CREATE TABLE education_subjects (
    id VARCHAR(36) PRIMARY KEY,
    user_id VARCHAR(36) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    category VARCHAR(50) NOT NULL DEFAULT 'ACADEMIC',
    progress DECIMAL(5,2) NOT NULL DEFAULT 0.00,
    priority VARCHAR(20) NOT NULL DEFAULT 'MEDIUM',
    target_date DATE,
    created_at TIMESTAMP NOT NULL,
    updated_at TIMESTAMP NOT NULL
);

-- Education Courses Table
CREATE TABLE education_courses (
    id VARCHAR(36) PRIMARY KEY,
    user_id VARCHAR(36) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    subject_id VARCHAR(36) REFERENCES education_subjects(id) ON DELETE SET NULL,
    course_name VARCHAR(255) NOT NULL,
    provider VARCHAR(255),
    instructor VARCHAR(255),
    start_date DATE,
    target_completion_date DATE,
    progress DECIMAL(5,2) NOT NULL DEFAULT 0.00,
    created_at TIMESTAMP NOT NULL,
    updated_at TIMESTAMP NOT NULL
);

-- Study Sessions Table
CREATE TABLE study_sessions (
    id VARCHAR(36) PRIMARY KEY,
    user_id VARCHAR(36) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    subject_id VARCHAR(36) REFERENCES education_subjects(id) ON DELETE SET NULL,
    course_id VARCHAR(36) REFERENCES education_courses(id) ON DELETE SET NULL,
    start_time TIMESTAMP NOT NULL,
    end_time TIMESTAMP NOT NULL,
    duration_minutes INT NOT NULL,
    study_type VARCHAR(50) NOT NULL DEFAULT 'THEORY', -- THEORY, CODING, PROBLEM_SOLVING, REVISION, MOCK_TEST
    notes TEXT,
    created_at TIMESTAMP NOT NULL
);

-- Education Exams Table
CREATE TABLE education_exams (
    id VARCHAR(36) PRIMARY KEY,
    user_id VARCHAR(36) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    subject_id VARCHAR(36) REFERENCES education_subjects(id) ON DELETE SET NULL,
    exam_name VARCHAR(255) NOT NULL,
    exam_date DATE NOT NULL,
    target_score VARCHAR(50),
    notes TEXT,
    status VARCHAR(30) NOT NULL DEFAULT 'UPCOMING',
    created_at TIMESTAMP NOT NULL
);

-- 4. Projects Table
CREATE TABLE projects (
    id VARCHAR(36) PRIMARY KEY,
    user_id VARCHAR(36) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    category VARCHAR(50) NOT NULL DEFAULT 'PERSONAL',
    start_date DATE,
    deadline DATE,
    priority VARCHAR(20) NOT NULL DEFAULT 'MEDIUM',
    status VARCHAR(30) NOT NULL DEFAULT 'ACTIVE', -- PLANNING, ACTIVE, ON_HOLD, COMPLETED, ARCHIVED
    linked_goal_id VARCHAR(36) REFERENCES goals(id) ON DELETE SET NULL,
    created_at TIMESTAMP NOT NULL,
    updated_at TIMESTAMP NOT NULL
);

-- Add project_id to tasks table
ALTER TABLE tasks ADD COLUMN project_id VARCHAR(36) REFERENCES projects(id) ON DELETE SET NULL;

-- 5. Reviews Table (Daily & Weekly Reviews)
CREATE TABLE reviews (
    id VARCHAR(36) PRIMARY KEY,
    user_id VARCHAR(36) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    review_type VARCHAR(20) NOT NULL, -- DAILY, WEEKLY
    review_date DATE NOT NULL,
    went_well TEXT,
    didnt_go_well TEXT,
    to_improve TEXT,
    next_priorities TEXT,
    productivity_score INT,
    created_at TIMESTAMP NOT NULL,
    CONSTRAINT uk_user_review UNIQUE (user_id, review_type, review_date)
);

-- 6. Notifications Table
CREATE TABLE notifications (
    id VARCHAR(36) PRIMARY KEY,
    user_id VARCHAR(36) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    message TEXT NOT NULL,
    notification_type VARCHAR(50) NOT NULL, -- TASK, HABIT, EXAM, GOAL, BILL, STUDY
    reference_id VARCHAR(36),
    is_read BOOLEAN NOT NULL DEFAULT FALSE,
    scheduled_at TIMESTAMP NOT NULL,
    created_at TIMESTAMP NOT NULL
);

-- Indexes for performance
CREATE INDEX idx_habits_user ON habits(user_id, status);
CREATE INDEX idx_habit_logs_date ON habit_logs(user_id, log_date);
CREATE INDEX idx_health_logs_user ON health_logs(user_id, log_date);
CREATE INDEX idx_study_sessions_user ON study_sessions(user_id, start_time);
CREATE INDEX idx_projects_user ON projects(user_id, status);
CREATE INDEX idx_notifications_user ON notifications(user_id, is_read);
