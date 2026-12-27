-- LifeOS V2 — Personal Finance Module Migration Schema

-- 1. Financial Accounts Table
CREATE TABLE financial_accounts (
    id VARCHAR(36) PRIMARY KEY,
    user_id VARCHAR(36) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    institution VARCHAR(255) NOT NULL,
    account_type VARCHAR(50) NOT NULL,
    currency VARCHAR(10) NOT NULL DEFAULT 'INR',
    opening_balance DECIMAL(19,4) NOT NULL DEFAULT 0.0000,
    current_balance DECIMAL(19,4) NOT NULL DEFAULT 0.0000,
    masked_account_number VARCHAR(100),
    account_status VARCHAR(30) NOT NULL DEFAULT 'ACTIVE',
    balance_source VARCHAR(30) NOT NULL DEFAULT 'MANUAL',
    notes TEXT,
    created_at TIMESTAMP NOT NULL,
    updated_at TIMESTAMP NOT NULL,
    last_synced_at TIMESTAMP
);

-- 2. Financial Categories Table
CREATE TABLE financial_categories (
    id VARCHAR(36) PRIMARY KEY,
    user_id VARCHAR(36) REFERENCES users(id) ON DELETE CASCADE,
    name VARCHAR(100) NOT NULL,
    parent_id VARCHAR(36) REFERENCES financial_categories(id) ON DELETE SET NULL,
    type VARCHAR(30) NOT NULL,
    icon VARCHAR(50),
    color VARCHAR(30),
    is_system BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP NOT NULL
);

-- 3. Finance Import Jobs Table
CREATE TABLE finance_import_jobs (
    id VARCHAR(36) PRIMARY KEY,
    user_id VARCHAR(36) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    file_name VARCHAR(255) NOT NULL,
    provider_format VARCHAR(50) NOT NULL,
    total_parsed INT NOT NULL DEFAULT 0,
    total_imported INT NOT NULL DEFAULT 0,
    total_flagged_duplicates INT NOT NULL DEFAULT 0,
    status VARCHAR(30) NOT NULL,
    created_at TIMESTAMP NOT NULL
);

-- 4. Financial Transactions Table
CREATE TABLE financial_transactions (
    id VARCHAR(36) PRIMARY KEY,
    user_id VARCHAR(36) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    transaction_date TIMESTAMP NOT NULL,
    description VARCHAR(500) NOT NULL,
    amount DECIMAL(19,4) NOT NULL,
    currency VARCHAR(10) NOT NULL DEFAULT 'INR',
    transaction_type VARCHAR(30) NOT NULL,
    category_id VARCHAR(36) REFERENCES financial_categories(id) ON DELETE SET NULL,
    subcategory VARCHAR(100),
    payment_method VARCHAR(50) NOT NULL,
    source_account_id VARCHAR(36) REFERENCES financial_accounts(id) ON DELETE SET NULL,
    destination_account_id VARCHAR(36) REFERENCES financial_accounts(id) ON DELETE SET NULL,
    provider_app_name VARCHAR(100),
    notes TEXT,
    tags VARCHAR(500),
    import_source VARCHAR(50) NOT NULL DEFAULT 'MANUAL',
    external_reference_id VARCHAR(255),
    reconciliation_status VARCHAR(30) NOT NULL DEFAULT 'UNRECONCILED',
    import_job_id VARCHAR(36) REFERENCES finance_import_jobs(id) ON DELETE SET NULL,
    created_at TIMESTAMP NOT NULL,
    updated_at TIMESTAMP NOT NULL
);

-- 5. Financial Budgets Table
CREATE TABLE financial_budgets (
    id VARCHAR(36) PRIMARY KEY,
    user_id VARCHAR(36) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    category_id VARCHAR(36) REFERENCES financial_categories(id) ON DELETE CASCADE,
    amount_limit DECIMAL(19,4) NOT NULL,
    period_type VARCHAR(30) NOT NULL DEFAULT 'MONTHLY',
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    created_at TIMESTAMP NOT NULL,
    updated_at TIMESTAMP NOT NULL
);

-- 6. Savings Goals Table
CREATE TABLE savings_goals (
    id VARCHAR(36) PRIMARY KEY,
    user_id VARCHAR(36) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    target_amount DECIMAL(19,4) NOT NULL,
    current_amount DECIMAL(19,4) NOT NULL DEFAULT 0.0000,
    target_date DATE,
    linked_account_id VARCHAR(36) REFERENCES financial_accounts(id) ON DELETE SET NULL,
    linked_v1_goal_id VARCHAR(36) REFERENCES goals(id) ON DELETE SET NULL,
    status VARCHAR(30) NOT NULL DEFAULT 'IN_PROGRESS',
    notes TEXT,
    created_at TIMESTAMP NOT NULL,
    updated_at TIMESTAMP NOT NULL
);

-- 7. Recurring Financial Rules Table
CREATE TABLE recurring_financial_rules (
    id VARCHAR(36) PRIMARY KEY,
    user_id VARCHAR(36) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    amount DECIMAL(19,4) NOT NULL,
    transaction_type VARCHAR(30) NOT NULL,
    category_id VARCHAR(36) REFERENCES financial_categories(id) ON DELETE SET NULL,
    source_account_id VARCHAR(36) REFERENCES financial_accounts(id) ON DELETE SET NULL,
    destination_account_id VARCHAR(36) REFERENCES financial_accounts(id) ON DELETE SET NULL,
    frequency VARCHAR(30) NOT NULL,
    next_due_date DATE NOT NULL,
    auto_create_transaction BOOLEAN NOT NULL DEFAULT FALSE,
    status VARCHAR(30) NOT NULL DEFAULT 'ACTIVE',
    created_at TIMESTAMP NOT NULL,
    updated_at TIMESTAMP NOT NULL
);

-- 8. Investment Holdings Table
CREATE TABLE investment_holdings (
    id VARCHAR(36) PRIMARY KEY,
    user_id VARCHAR(36) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    account_id VARCHAR(36) NOT NULL REFERENCES financial_accounts(id) ON DELETE CASCADE,
    asset_name VARCHAR(255) NOT NULL,
    ticker_symbol VARCHAR(50),
    asset_class VARCHAR(50) NOT NULL,
    quantity DECIMAL(19,6) NOT NULL DEFAULT 0.000000,
    purchase_date DATE NOT NULL,
    average_buy_price DECIMAL(19,4) NOT NULL DEFAULT 0.0000,
    total_invested DECIMAL(19,4) NOT NULL DEFAULT 0.0000,
    current_price DECIMAL(19,4) NOT NULL DEFAULT 0.0000,
    valuation_date TIMESTAMP NOT NULL,
    price_source VARCHAR(50) NOT NULL DEFAULT 'MANUAL',
    notes TEXT,
    created_at TIMESTAMP NOT NULL,
    updated_at TIMESTAMP NOT NULL
);

-- 9. Investment Transactions Table
CREATE TABLE investment_transactions (
    id VARCHAR(36) PRIMARY KEY,
    user_id VARCHAR(36) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    holding_id VARCHAR(36) NOT NULL REFERENCES investment_holdings(id) ON DELETE CASCADE,
    transaction_date TIMESTAMP NOT NULL,
    action_type VARCHAR(30) NOT NULL,
    units DECIMAL(19,6) NOT NULL,
    price_per_unit DECIMAL(19,4) NOT NULL,
    total_amount DECIMAL(19,4) NOT NULL,
    fees DECIMAL(19,4) NOT NULL DEFAULT 0.0000,
    notes TEXT,
    created_at TIMESTAMP NOT NULL
);

-- 10. SIP Schedules Table
CREATE TABLE sip_schedules (
    id VARCHAR(36) PRIMARY KEY,
    user_id VARCHAR(36) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    holding_id VARCHAR(36) REFERENCES investment_holdings(id) ON DELETE CASCADE,
    fund_name VARCHAR(255) NOT NULL,
    sip_amount DECIMAL(19,4) NOT NULL,
    frequency VARCHAR(30) NOT NULL DEFAULT 'MONTHLY',
    due_day_of_month INT NOT NULL DEFAULT 1,
    next_execution_date DATE NOT NULL,
    source_account_id VARCHAR(36) REFERENCES financial_accounts(id) ON DELETE SET NULL,
    status VARCHAR(30) NOT NULL DEFAULT 'ACTIVE',
    created_at TIMESTAMP NOT NULL,
    updated_at TIMESTAMP NOT NULL
);

-- Indexes for optimal querying
CREATE INDEX idx_fin_accounts_user ON financial_accounts(user_id, account_status);
CREATE INDEX idx_fin_tx_user_date ON financial_transactions(user_id, transaction_date);
CREATE INDEX idx_fin_tx_type ON financial_transactions(user_id, transaction_type);
CREATE INDEX idx_fin_tx_ext_ref ON financial_transactions(user_id, external_reference_id);
CREATE INDEX idx_fin_budgets_user ON financial_budgets(user_id, period_type);
CREATE INDEX idx_inv_holdings_user ON investment_holdings(user_id, asset_class);
