CREATE TABLE calendar_events (
    id VARCHAR(36) PRIMARY KEY,
    user_id VARCHAR(36) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    event_date DATE NOT NULL,
    event_time TIME,
    event_type VARCHAR(20) NOT NULL,
    notes TEXT,
    repeats_yearly BOOLEAN NOT NULL DEFAULT FALSE
);

CREATE INDEX idx_calendar_events_user ON calendar_events(user_id);
