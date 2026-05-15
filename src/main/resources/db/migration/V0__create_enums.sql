-- ============================================================
-- V0__create_enums.sql
-- Create PostgreSQL ENUM types (must run first)
-- ============================================================

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- User roles enum
-- Note: include new roles `PROJECT_MANAGER` and `DEPARTMENT_LEADER` inline
CREATE TYPE user_role AS ENUM ('PROJECT_LEADER', 'PROJECT_MANAGER', 'DIRECTOR', 'TEAM_MEMBER', 'DEPARTMENT_LEADER');

-- Project phases enum
CREATE TYPE phase_type AS ENUM ('NEW_REQUEST', 'PROPOSAL', 'EXECUTION', 'EVALUATION', 'DONE');

-- Risk severity enum
CREATE TYPE severity_type AS ENUM ('HIGH', 'MEDIUM', 'LOW');

-- Lesson type enum
CREATE TYPE lesson_type_enum AS ENUM ('WENT_WELL', 'WENT_WRONG', 'IMPROVEMENT');