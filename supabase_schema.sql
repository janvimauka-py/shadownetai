-- ================================================================
-- SHADOW NETWORK: SUPABASE POSTGRESQL RELATIONAL SCHEMA
-- Decentralized Emergency Communication & Incident Command
-- ================================================================

-- Enable PostGIS for geospatial emergency clustering
CREATE EXTENSION IF NOT EXISTS postgis;
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. PROFILES & CITIZEN IDENTITIES
CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    node_id VARCHAR(64) UNIQUE NOT NULL,
    display_name VARCHAR(100) NOT NULL,
    role VARCHAR(32) DEFAULT 'CITIZEN' CHECK (role IN ('CITIZEN', 'VOLUNTEER', 'RESPONDER_PARAMEDIC', 'RESPONDER_SEARCH_RESCUE', 'DISPATCHER')),
    safety_status VARCHAR(32) DEFAULT 'SAFE' CHECK (safety_status IN ('SAFE', 'NEED_HELP', 'NEED_MEDICAL', 'STRANDED', 'LOOKING_FOR_SOMEONE')),
    battery_level INT DEFAULT 100,
    emergency_contact_name VARCHAR(120),
    emergency_contact_phone VARCHAR(32),
    blood_group VARCHAR(8),
    allergies TEXT,
    last_seen_at TIMESTAMPTZ DEFAULT NOW(),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. EMERGENCY SOS ALERTS
CREATE TABLE IF NOT EXISTS public.sos_alerts (
    id VARCHAR(32) PRIMARY KEY, -- e.g. 'SOS-2026-9F12'
    creator_node_id VARCHAR(64) NOT NULL,
    creator_name VARCHAR(100) NOT NULL,
    category VARCHAR(32) NOT NULL CHECK (category IN ('GENERAL', 'MEDICAL', 'TRAPPED', 'EVACUATION', 'MISSING_PERSON', 'OTHER')),
    priority VARCHAR(16) DEFAULT 'CRITICAL' CHECK (priority IN ('CRITICAL', 'URGENT', 'MONITOR', 'RESOLVED')),
    latitude DOUBLE PRECISION,
    longitude DOUBLE PRECISION,
    message TEXT NOT NULL,
    status VARCHAR(16) DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE', 'ASSIGNED', 'RESOLVED', 'CANCELLED')),
    assigned_responder VARCHAR(100),
    responder_notes TEXT,
    relay_count INT DEFAULT 1,
    verified BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    resolved_at TIMESTAMPTZ
);

-- 3. SAFE ZONES & HAZARD REPORTS
CREATE TABLE IF NOT EXISTS public.safe_zones (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(150) NOT NULL,
    facility_type VARCHAR(32) NOT NULL CHECK (facility_type IN ('SHELTER', 'HOSPITAL', 'POLICE', 'FIRE_STATION', 'WATER_FOOD', 'SAFE_HIGH_GROUND')),
    category VARCHAR(16) NOT NULL CHECK (category IN ('SAFE', 'DANGER', 'WARNING')),
    latitude DOUBLE PRECISION NOT NULL,
    longitude DOUBLE PRECISION NOT NULL,
    address TEXT,
    description TEXT,
    facilities TEXT[],
    capacity_current INT DEFAULT 0,
    capacity_max INT DEFAULT 0,
    verified BOOLEAN DEFAULT FALSE,
    verified_by VARCHAR(100),
    source VARCHAR(24) DEFAULT 'COMMUNITY' CHECK (source IN ('OFFICIAL', 'COMMUNITY', 'MESH_BEACON')),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. EMERGENCY BULLETIN POSTS
CREATE TABLE IF NOT EXISTS public.emergency_posts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    author_node_id VARCHAR(64) NOT NULL,
    author_name VARCHAR(100) NOT NULL,
    title VARCHAR(200) NOT NULL,
    content TEXT NOT NULL,
    category VARCHAR(32) NOT NULL,
    severity VARCHAR(16) DEFAULT 'INFO',
    upvotes INT DEFAULT 1,
    verified BOOLEAN DEFAULT FALSE,
    is_official BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. MESH PACKET AUDIT & RELAY LOGS
CREATE TABLE IF NOT EXISTS public.mesh_packet_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    packet_id VARCHAR(64) NOT NULL,
    packet_type VARCHAR(32) NOT NULL,
    source_node_id VARCHAR(64) NOT NULL,
    target_node_id VARCHAR(64) NOT NULL,
    hop_count INT NOT NULL,
    max_hops INT NOT NULL,
    relay_path TEXT[] NOT NULL,
    delivery_status VARCHAR(24) NOT NULL,
    encrypted BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Spatial Indexes for Proximity Queries
CREATE INDEX IF NOT EXISTS idx_sos_location ON public.sos_alerts (latitude, longitude);
CREATE INDEX IF NOT EXISTS idx_safe_zones_location ON public.safe_zones (latitude, longitude);
