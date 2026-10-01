CREATE TABLE users (
    id VARCHAR(36) PRIMARY KEY,
    email VARCHAR(255) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    full_name VARCHAR(255) NOT NULL,
    created_at TIMESTAMP NOT NULL,
    updated_at TIMESTAMP NOT NULL
);

CREATE TABLE user_preferences (
    user_id VARCHAR(36) PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
    time_zone VARCHAR(100) NOT NULL DEFAULT 'Asia/Kolkata',
    preferred_currency VARCHAR(10) NOT NULL DEFAULT 'INR',
    week_start VARCHAR(20) NOT NULL DEFAULT 'MONDAY',
    theme VARCHAR(20) NOT NULL DEFAULT 'LIGHT',
    daily_productivity_target INT NOT NULL DEFAULT 5,
    created_at TIMESTAMP NOT NULL,
    updated_at TIMESTAMP NOT NULL
);

CREATE TABLE goals (
    id VARCHAR(36) PRIMARY KEY,
    user_id VARCHAR(36) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    motivation TEXT,
    horizon VARCHAR(50) NOT NULL,
    goal_type VARCHAR(50) NOT NULL,
    start_date DATE NOT NULL,
    target_date DATE,
    status VARCHAR(50) NOT NULL,
    target_value DECIMAL(19,4),
    current_value DECIMAL(19,4),
    unit VARCHAR(50),
    category VARCHAR(50),
    icon VARCHAR(50),
    created_at TIMESTAMP NOT NULL,
    updated_at TIMESTAMP NOT NULL
);

CREATE TABLE goal_milestones (
    id VARCHAR(36) PRIMARY KEY,
    goal_id VARCHAR(36) NOT NULL REFERENCES goals(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    completed BOOLEAN NOT NULL DEFAULT FALSE,
    target_date DATE,
    created_at TIMESTAMP NOT NULL
);

CREATE TABLE tasks (
    id VARCHAR(36) PRIMARY KEY,
    user_id VARCHAR(36) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    category VARCHAR(50) NOT NULL,
    priority VARCHAR(20) NOT NULL,
    due_date DATE,
    start_date DATE,
    scheduled_time TIME,
    estimated_duration_minutes INT,
    status VARCHAR(30) NOT NULL,
    recurring_rule VARCHAR(30) NOT NULL DEFAULT 'NONE',
    recurring_from VARCHAR(30) DEFAULT 'SCHEDULED_DATE',
    linked_goal_id VARCHAR(36) REFERENCES goals(id) ON DELETE SET NULL,
    parent_task_id VARCHAR(36),
    reward_issued BOOLEAN NOT NULL DEFAULT FALSE,
    monetary_reward_amount DECIMAL(19,2),
    monetary_reward_currency VARCHAR(10) DEFAULT 'INR',
    monetary_reward_note TEXT,
    non_monetary_reward_name VARCHAR(255),
    non_monetary_reward_description TEXT,
    non_monetary_reward_value DECIMAL(19,2),
    non_monetary_reward_emoji VARCHAR(50),
    tags VARCHAR(500),
    created_at TIMESTAMP NOT NULL,
    updated_at TIMESTAMP NOT NULL,
    completed_at TIMESTAMP
);

CREATE TABLE subtasks (
    id VARCHAR(36) PRIMARY KEY,
    task_id VARCHAR(36) NOT NULL REFERENCES tasks(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    completed BOOLEAN NOT NULL DEFAULT FALSE,
    position INT NOT NULL DEFAULT 0,
    created_at TIMESTAMP NOT NULL
);

CREATE TABLE reward_transactions (
    id VARCHAR(36) PRIMARY KEY,
    user_id VARCHAR(36) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    amount DECIMAL(19,2) NOT NULL DEFAULT 0.00,
    currency VARCHAR(10) NOT NULL DEFAULT 'INR',
    transaction_type VARCHAR(50) NOT NULL,
    source_task_id VARCHAR(36) REFERENCES tasks(id) ON DELETE SET NULL,
    non_monetary_reward_name VARCHAR(255),
    non_monetary_reward_emoji VARCHAR(50),
    description TEXT NOT NULL,
    status VARCHAR(30) NOT NULL,
    reference_transaction_id VARCHAR(36),
    created_at TIMESTAMP NOT NULL
);

CREATE TABLE reward_targets (
    id VARCHAR(36) PRIMARY KEY,
    user_id VARCHAR(36) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    target_type VARCHAR(50) NOT NULL,
    target_amount DECIMAL(19,2) NOT NULL,
    current_amount DECIMAL(19,2) NOT NULL DEFAULT 0.00,
    status VARCHAR(30) NOT NULL,
    created_at TIMESTAMP NOT NULL,
    updated_at TIMESTAMP NOT NULL
);

CREATE TABLE bucket_list_items (
    id VARCHAR(36) PRIMARY KEY,
    user_id VARCHAR(36) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    category VARCHAR(50) NOT NULL,
    image_url TEXT,
    estimated_price DECIMAL(19,2) NOT NULL DEFAULT 0.00,
    currency VARCHAR(10) NOT NULL DEFAULT 'INR',
    product_url TEXT,
    priority VARCHAR(20) NOT NULL,
    date_added DATE NOT NULL,
    target_purchase_date DATE,
    status VARCHAR(30) NOT NULL,
    linked_goal_id VARCHAR(36) REFERENCES goals(id) ON DELETE SET NULL,
    linked_reward_target_id VARCHAR(36) REFERENCES reward_targets(id) ON DELETE SET NULL,
    notes TEXT,
    created_at TIMESTAMP NOT NULL,
    updated_at TIMESTAMP NOT NULL
);

CREATE INDEX idx_tasks_user_status ON tasks(user_id, status);
CREATE INDEX idx_tasks_user_due_date ON tasks(user_id, due_date);
CREATE INDEX idx_goals_user_horizon ON goals(user_id, horizon);
CREATE INDEX idx_reward_tx_user ON reward_transactions(user_id, created_at);
CREATE INDEX idx_bucket_user_status ON bucket_list_items(user_id, status);
