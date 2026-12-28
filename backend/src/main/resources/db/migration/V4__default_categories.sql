-- Default categories so budgets can track one kind of spending
INSERT INTO financial_categories (id, user_id, name, type, is_system, created_at) VALUES
    ('sys-food', NULL, 'Food & Dining', 'EXPENSE', TRUE, CURRENT_TIMESTAMP),
    ('sys-grocery', NULL, 'Groceries', 'EXPENSE', TRUE, CURRENT_TIMESTAMP),
    ('sys-transport', NULL, 'Transport', 'EXPENSE', TRUE, CURRENT_TIMESTAMP),
    ('sys-bills', NULL, 'Bills & Utilities', 'EXPENSE', TRUE, CURRENT_TIMESTAMP),
    ('sys-rent', NULL, 'Rent', 'EXPENSE', TRUE, CURRENT_TIMESTAMP),
    ('sys-shopping', NULL, 'Shopping', 'EXPENSE', TRUE, CURRENT_TIMESTAMP),
    ('sys-health', NULL, 'Health', 'EXPENSE', TRUE, CURRENT_TIMESTAMP),
    ('sys-study', NULL, 'Education', 'EXPENSE', TRUE, CURRENT_TIMESTAMP),
    ('sys-fun', NULL, 'Entertainment', 'EXPENSE', TRUE, CURRENT_TIMESTAMP),
    ('sys-travel', NULL, 'Travel', 'EXPENSE', TRUE, CURRENT_TIMESTAMP),
    ('sys-other', NULL, 'Other', 'EXPENSE', TRUE, CURRENT_TIMESTAMP),
    ('sys-salary', NULL, 'Salary', 'INCOME', TRUE, CURRENT_TIMESTAMP),
    ('sys-otherinc', NULL, 'Other Income', 'INCOME', TRUE, CURRENT_TIMESTAMP);
