-- ============================================================
-- V0__create_enums.sql
-- Create PostgreSQL ENUM types (must run first)
-- ============================================================

-- User roles enum
CREATE TYPE user_role AS ENUM ('PROJECT_LEADER', 'DIRECTOR', 'TEAM_MEMBER');

-- Project phases enum
CREATE TYPE phase_type AS ENUM ('NEW_REQUEST', 'PROPOSAL', 'EXECUTION', 'EVALUATION', 'DONE');

-- Project types enum
CREATE TYPE project_type_enum AS ENUM ('COMPLEX', 'NON_COMPLEX');

-- Risk severity enum
CREATE TYPE severity_type AS ENUM ('HIGH', 'MEDIUM', 'LOW');

-- Lesson type enum
CREATE TYPE lesson_type_enum AS ENUM ('WENT_WELL', 'WENT_WRONG', 'IMPROVEMENT');
