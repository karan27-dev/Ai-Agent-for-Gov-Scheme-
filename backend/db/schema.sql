"""
PostgreSQL Schema for Sylithe Gov Agent
Run with: psql -U postgres -d sylithe -f schema.sql
"""

-- ──────────────────────────────────────────────────────────────────────────────
-- 1. USERS (citizen profiles)
-- ──────────────────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS users (
    id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name              TEXT NOT NULL,
    age               INTEGER,
    gender            TEXT CHECK (gender IN ('Male','Female','Other','Prefer not to say')),
    state             TEXT,
    district          TEXT,
    village           TEXT,
    location_type     TEXT CHECK (location_type IN ('Rural','Urban','Semi-Urban')),
    income_range      TEXT,
    occupation        TEXT,
    education_level   TEXT,
    disability_status BOOLEAN DEFAULT FALSE,
    caste_category    TEXT DEFAULT 'Not Specified',
    land_ownership    BOOLEAN DEFAULT FALSE,
    land_area_acres   NUMERIC(6,2),
    family_size       INTEGER DEFAULT 1,
    dependents        INTEGER DEFAULT 0,
    existing_benefits TEXT[],
    has_bank_account  BOOLEAN DEFAULT FALSE,
    has_aadhaar       BOOLEAN DEFAULT FALSE,
    has_pan           BOOLEAN DEFAULT FALSE,
    mobile_number     TEXT,
    completion_score  INTEGER DEFAULT 0,
    created_at        TIMESTAMPTZ DEFAULT NOW(),
    updated_at        TIMESTAMPTZ DEFAULT NOW()
);

-- ──────────────────────────────────────────────────────────────────────────────
-- 2. SCHEMES (crawled + parsed government schemes)
-- ──────────────────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS schemes (
    id                    UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name                  TEXT NOT NULL,
    ministry              TEXT,
    state                 TEXT DEFAULT 'Central',
    category              TEXT,
    benefit               TEXT,
    benefit_value         TEXT,
    deadline              DATE,
    eligibility_summary   TEXT,
    documents_required    TEXT[],
    portal_url            TEXT,
    automatable           BOOLEAN DEFAULT FALSE,
    tags                  TEXT[],
    raw_html              TEXT,
    embedding_id          TEXT,          -- reference to vector store entry
    last_crawled_at       TIMESTAMPTZ,
    created_at            TIMESTAMPTZ DEFAULT NOW(),
    updated_at            TIMESTAMPTZ DEFAULT NOW()
);

-- ──────────────────────────────────────────────────────────────────────────────
-- 3. USER_SCHEME_MATCHES (AI-computed eligibility scores)
-- ──────────────────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS user_scheme_matches (
    id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id           UUID REFERENCES users(id) ON DELETE CASCADE,
    scheme_id         UUID REFERENCES schemes(id) ON DELETE CASCADE,
    score             INTEGER CHECK (score BETWEEN 0 AND 100),
    confidence        TEXT CHECK (confidence IN ('High','Medium','Low')),
    matched_criteria  TEXT[],
    missed_criteria   TEXT[],
    reasoning         TEXT,
    status            TEXT DEFAULT 'eligible',
    computed_at       TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(user_id, scheme_id)
);

-- ──────────────────────────────────────────────────────────────────────────────
-- 4. DOCUMENTS
-- ──────────────────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS documents (
    id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id           UUID REFERENCES users(id) ON DELETE CASCADE,
    name              TEXT NOT NULL,
    type              TEXT NOT NULL,
    status            TEXT DEFAULT 'pending'
                      CHECK (status IN ('pending','uploaded','ocr_processing','verified','rejected')),
    file_url          TEXT,
    ocr_fields        JSONB DEFAULT '{}',
    validation_errors TEXT[],
    uploaded_at       TIMESTAMPTZ,
    created_at        TIMESTAMPTZ DEFAULT NOW(),
    updated_at        TIMESTAMPTZ DEFAULT NOW()
);

-- ──────────────────────────────────────────────────────────────────────────────
-- 5. APPLICATIONS
-- ──────────────────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS applications (
    id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id          UUID REFERENCES users(id) ON DELETE CASCADE,
    scheme_id        UUID REFERENCES schemes(id),
    status           TEXT DEFAULT 'not_started'
                     CHECK (status IN ('not_started','eligible','documents_pending','submitted','under_review','approved','rejected')),
    submitted_at     TIMESTAMPTZ,
    reference_number TEXT,
    pdf_url          TEXT,
    created_at       TIMESTAMPTZ DEFAULT NOW(),
    updated_at       TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS application_timeline (
    id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    application_id UUID REFERENCES applications(id) ON DELETE CASCADE,
    label          TEXT NOT NULL,
    description    TEXT,
    timestamp      TIMESTAMPTZ DEFAULT NOW(),
    status         TEXT CHECK (status IN ('done','active','pending')),
    icon           TEXT
);

-- ──────────────────────────────────────────────────────────────────────────────
-- 6. AGENT_TASKS
-- ──────────────────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS agent_tasks (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    type        TEXT NOT NULL,
    status      TEXT DEFAULT 'queued'
                CHECK (status IN ('queued','running','done','failed')),
    payload     JSONB DEFAULT '{}',
    result      TEXT,
    retry_count INTEGER DEFAULT 0,
    created_at  TIMESTAMPTZ DEFAULT NOW(),
    updated_at  TIMESTAMPTZ DEFAULT NOW()
);

-- ──────────────────────────────────────────────────────────────────────────────
-- 7. WORKFLOW_LOGS (n8n execution records)
-- ──────────────────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS workflow_logs (
    id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    workflow_name  TEXT NOT NULL,
    execution_id   TEXT,
    status         TEXT CHECK (status IN ('success','failure','running')),
    payload        JSONB,
    response       JSONB,
    duration_ms    INTEGER,
    created_at     TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_matches_user    ON user_scheme_matches(user_id);
CREATE INDEX IF NOT EXISTS idx_docs_user       ON documents(user_id);
CREATE INDEX IF NOT EXISTS idx_apps_user       ON applications(user_id);
CREATE INDEX IF NOT EXISTS idx_tasks_status    ON agent_tasks(status);
CREATE INDEX IF NOT EXISTS idx_schemes_cat     ON schemes(category);
