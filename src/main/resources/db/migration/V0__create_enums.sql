-- ============================================================
-- V0__create_enums.sql
-- PostgreSQL ENUM types + extensions (must run first)
-- ============================================================

CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TYPE user_role AS ENUM (
    'PROJECT_LEADER',
    'PROJECT_MANAGER',
    'DIRECTOR',
    'TEAM_MEMBER',
    'DEPARTMENT_LEADER'
);

CREATE TYPE phase_type AS ENUM (
    'NEW_REQUEST',
    'PROPOSAL',
    'EXECUTION',
    'EVALUATION',
    'DONE'
);

CREATE TYPE severity_type AS ENUM (
    'HIGH',
    'MEDIUM',
    'LOW'
);

CREATE TYPE lesson_type_enum AS ENUM (
    'WENT_WELL',
    'WENT_WRONG',
    'IMPROVEMENT'
);

CREATE TYPE project_status_type AS ENUM (
    'ON_TRACK',
    'MONITOR',
    'AT_RISK',
    'DELAYED'
);