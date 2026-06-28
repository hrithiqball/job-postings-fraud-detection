-- Run this against your Neon Postgres database:
--   psql $DATABASE_URL -f migrations/001_initial.sql

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

CREATE TABLE IF NOT EXISTS predictions (
    id                UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    job_title         TEXT,
    company_name      TEXT,
    fraud_probability REAL NOT NULL,
    risk_category     TEXT NOT NULL CHECK (risk_category IN ('low', 'medium', 'high')),
    model_used        TEXT NOT NULL CHECK (model_used IN ('nb', 'rf')),
    input_features    JSONB NOT NULL,
    created_at        TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_predictions_risk    ON predictions (risk_category);
CREATE INDEX IF NOT EXISTS idx_predictions_created ON predictions (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_predictions_model   ON predictions (model_used);

CREATE TABLE IF NOT EXISTS user_reports (
    id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    prediction_id UUID NOT NULL REFERENCES predictions (id) ON DELETE CASCADE,
    reason        TEXT,
    created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_reports_prediction ON user_reports (prediction_id);
