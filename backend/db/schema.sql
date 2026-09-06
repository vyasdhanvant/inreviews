CREATE EXTENSION IF NOT EXISTS pgcrypto;
CREATE EXTENSION IF NOT EXISTS pg_trgm;

CREATE TABLE entities (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    canonical_name TEXT NOT NULL,
    entity_type VARCHAR(20) NOT NULL CHECK (entity_type IN ('RUPP','NGO','NPO_SECTION8')),
    status VARCHAR(20) NOT NULL DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE','INACTIVE','DELISTED')),
    state TEXT NOT NULL, district TEXT, sector TEXT, year_founded SMALLINT,
    registered_address TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(), updated_at TIMESTAMPTZ DEFAULT NOW()
);
CREATE INDEX idx_entities_name_trgm ON entities USING GIN (canonical_name gin_trgm_ops);
CREATE INDEX idx_entities_type ON entities(entity_type);
CREATE INDEX idx_entities_state ON entities(state);

CREATE TABLE entity_identifiers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    entity_id UUID NOT NULL REFERENCES entities(id) ON DELETE CASCADE,
    identifier_type VARCHAR(50) NOT NULL, identifier_value TEXT NOT NULL,
    source VARCHAR(50) NOT NULL, source_url TEXT,
    is_active BOOLEAN DEFAULT TRUE, created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(identifier_type, identifier_value)
);
CREATE INDEX idx_identifiers_entity ON entity_identifiers(entity_id);

CREATE TABLE financials (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    entity_id UUID NOT NULL REFERENCES entities(id) ON DELETE CASCADE,
    fiscal_year SMALLINT NOT NULL,
    total_income NUMERIC(15,2), domestic_donations NUMERIC(15,2),
    foreign_contribution NUMERIC(15,2), government_grants NUMERIC(15,2),
    total_expenditure NUMERIC(15,2), program_expenses NUMERIC(15,2),
    administrative_expenses NUMERIC(15,2), salaries_paid NUMERIC(15,2),
    total_assets NUMERIC(15,2),
    source_document_type VARCHAR(100), source_url TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(entity_id, fiscal_year)
);

CREATE TABLE political_donations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    recipient_entity_id UUID NOT NULL REFERENCES entities(id) ON DELETE CASCADE,
    donor_name TEXT NOT NULL,
    donor_type VARCHAR(20) DEFAULT 'INDIVIDUAL' CHECK (donor_type IN ('INDIVIDUAL','CORPORATE','UNKNOWN')),
    donation_date DATE, amount NUMERIC(15,2) NOT NULL, payment_mode VARCHAR(20),
    fiscal_year SMALLINT NOT NULL, source_url TEXT, created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE compliance (
    entity_id UUID PRIMARY KEY REFERENCES entities(id) ON DELETE CASCADE,
    fcra_licence_status VARCHAR(20) DEFAULT 'NOT_APPLICABLE',
    fcra_last_return_fy SMALLINT, fcra_expiry_date DATE,
    it_12a_status VARCHAR(20) DEFAULT 'NOT_APPLICABLE',
    it_80g_status VARCHAR(20) DEFAULT 'NOT_APPLICABLE', it_return_fy SMALLINT,
    eci_form24a_fy SMALLINT, eci_audit_fy SMALLINT, eci_delisted_date DATE,
    overall_status VARCHAR(10) DEFAULT 'UNKNOWN' CHECK (overall_status IN ('GREEN','YELLOW','RED','UNKNOWN')),
    last_synced_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE people (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    full_name TEXT NOT NULL, normalized_name TEXT NOT NULL, din VARCHAR(8),
    created_at TIMESTAMPTZ DEFAULT NOW()
);
CREATE TABLE entity_people (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    entity_id UUID NOT NULL REFERENCES entities(id) ON DELETE CASCADE,
    person_id UUID NOT NULL REFERENCES people(id) ON DELETE CASCADE,
    role TEXT NOT NULL, appointment_date DATE, source VARCHAR(50),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(entity_id, person_id, role)
);

CREATE TABLE documents (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    entity_id UUID NOT NULL REFERENCES entities(id) ON DELETE CASCADE,
    document_type VARCHAR(100) NOT NULL, fiscal_year SMALLINT,
    file_url TEXT, source_url TEXT, downloaded_at TIMESTAMPTZ DEFAULT NOW()
);
