# WBPP Backend — Database Migration and Setup Documentation

**Date**: May 3, 2026  
**Project**: Witteveen+Bos Project Portal (WBPP)  
**Version**: 0.1.0-SNAPSHOT  
**Java**: 21 | **Spring Boot**: 3.2.5 | **PostgreSQL**: 16 (Alpine)

---

## Table of Contents

1. [Overview of Changes](#overview-of-changes)
2. [Files Added](#files-added)
3. [Files Modified](#files-modified)
4. [Files Removed](#files-removed)
5. [Database Schema](#database-schema)
6. [Setup and Deployment](#setup-and-deployment)
7. [Migration Flow (Flyway)](#migration-flow-flyway)
8. [Configuration Details](#configuration-details)
9. [Running the Application](#running-the-application)
10. [Verification](#verification)

---

## Overview of Changes

This document describes a complete **Docker-native database setup** for the WBPP Backend using PostgreSQL 16 and Flyway migrations. The previous hybrid approach (local Maven + Docker DB) has been replaced with a fully containerized architecture.

### Key Changes:
-  Dockerized PostgreSQL 16 with persistent volumes
-  Multi-stage Docker build for the Spring Boot application
-  Flyway database migrations (V0–V2) applied automatically on startup
-  Updated domain model: `Project` entity enhanced with `complexity_rating` VARCHAR(20) and `complexity_description` VARCHAR(500)
-  New join entity: `ProjectMember` for many-to-many relationship between projects and users
-  Removed: Old Docker configuration files and host-based Postgres references
-  Added: `WbppApplication.java` as Spring Boot entry point

---

## Files Added

### 1. **docker-compose.yml** (Repository Root)
Orchestrates PostgreSQL and Spring Boot containers.

**Key Features:**
- **PostgreSQL 16 Alpine** service named `15-db-1`
  - Database: `wbpp`
  - User: `wbpp_user` | Password: `wbpp_pass`
  - Port: `5433:5432` (host:container)
  - Health check: Every 10s, retries 5 times
  - Persistent volume: `db-data:/var/lib/postgresql/data`
- **Spring Boot** service named `15-app-1`
  - Depends on: Database (waits for healthy state)
  - Port: `8080:8080`
  - Environment variables: JDBC URL, username, password

**Port Mappings:**
```
Host Port 5433 ──> Container Port 5432 (PostgreSQL)
Host Port 8080 ──> Container Port 8080 (Spring Boot)
```

### 2. **Dockerfile** (Repository Root)
Multi-stage build: Maven build stage + JRE runtime stage.

**Build Stage (maven:3.9.5-eclipse-temurin-21):**
- Copies `pom.xml` and `src/` directory
- Runs `mvn -B -DskipTests package` to produce JAR

**Runtime Stage (eclipse-temurin:21-jre):**
- Copies compiled JAR from build stage
- Exposes port 8080
- Entry point: `java -jar /app/app.jar`

**Result:** Slim final image (~400 MB) with only JRE and JAR, no build tools.

### 3. **src/main/java/nl/witteveenbos/wbpp/WbppApplication.java**
Spring Boot application entry point.

```java
@SpringBootApplication
public class WbppApplication {
    public static void main(String[] args) {
        SpringApplication.run(WbppApplication.class, args);
    }
}
```

**Purpose:** Required by Spring Boot to enable component scanning, auto-configuration, and embedded Tomcat.

### 4. **src/main/resources/db/migration/V0__create_enums.sql**
Flyway migration #0: Create PostgreSQL ENUM types.

**Enums Created:**
- `user_role`: `PROJECT_LEADER`, `DIRECTOR`, `TEAM_MEMBER`
- `phase_type`: `NEW_REQUEST`, `PROPOSAL`, `EXECUTION`, `EVALUATION`, `DONE`
- `project_type_enum`: `COMPLEX`, `NON_COMPLEX`
- `severity_type`: `HIGH`, `MEDIUM`, `LOW`
- `lesson_type_enum`: `WENT_WELL`, `WENT_WRONG`, `IMPROVEMENT`

**Execution Order:** 1st (must run before schema that references these types)

### 5. **src/main/resources/db/migration/V1__init_schema.sql**
Flyway migration #1: Create all core tables and indexes.

**Tables (13 total):**
1. **users**: User accounts with role, email, password hash
2. **clients**: Project client organizations
3. **projects**: Main projects table with budget, phase, complexity fields
4. **project_members**: Join table (project ↔ user many-to-many)
5. **project_partners**: Supplier/partner organizations per project
6. **project_tasks**: Tasks assigned to team members
7. **update_logs**: Audit trail of project changes
8. **project_risks**: Project risks with severity levels
9. **project_documents**: Uploaded files and links
10. **evaluations**: Post-project evaluations (unique per project)
11. **lessons**: Lessons learned (went well/wrong/improvements)
12. **closure_checklist**: Project closure checklist items
13. **flyway_schema_history**: Auto-created by Flyway (tracks migrations)

**Schema Highlights:**
- **Column Changes (vs. old schema):**
  - `projects.description`: TEXT → `VARCHAR(500)` 
  - `projects.complexity_description`: NEW → `VARCHAR(500)` 
  - `projects.complexity_rating`: SMALLINT → `VARCHAR(20)` 
- **Foreign Keys:** All tables properly reference users/projects with ON DELETE CASCADE
- **Indexes (8 total):** On code, phase, lead_user_id, project_id, etc. for query performance
- **Timestamps:** All tables include `created_at` and/or `updated_at` (UTC)

**Execution Order:** 2nd (after V0 enums)

### 6. **src/main/resources/db/migration/V2__speed_data.sql**
Flyway migration #2: Seed demo project and link users.

**Idempotent Operations:**
1. **Create demo project** (only if no projects exist):
   - Code: 10001 (auto-incremented from max)
   - Name: "Demo Project"
   - Complexity Rating: "MEDIUM"
   - Phase: "NEW_REQUEST"
   - Country: "Netherlands"
2. **Link all users to first project:**
   - Inserts into `project_members` with role `TEAM_MEMBER`
   - Uses `ON CONFLICT DO NOTHING` to prevent duplicates
3. **Auto-assign lead user** (if none set):
   - Sets `lead_user_id` to first user's ID for demo project

**Execution Order:** 3rd (after schema created)

---

## Files Modified

### 1. **pom.xml**
**Change:** Added `<start-class>` property in `<properties>` block.

```xml
<properties>
    <java.version>21</java.version>
    <start-class>nl.witteveenbos.wbpp.WbppApplication</start-class>
    <jjwt.version>0.12.5</jjwt.version>
    <mapstruct.version>1.5.5.Final</mapstruct.version>
</properties>
```

**Reason:** Tells Spring Boot Maven plugin which class contains the `main()` method for JAR entry point. Required by `spring-boot-maven-plugin:repackage` goal in Docker build.

---

### 2. **src/main/java/nl/witteveenbos/wbpp/domain/Project.java**

**Changes:**
1. **Removed:** Old `@ManyToMany` collection `teamMembers` (many-to-many with join table)
2. **Added:** `@OneToMany` collection `members` of type `ProjectMember`
3. **Added:** Helper method `getTeamUsers()` — returns Set of users from project_members
4. **Added:** Helper method `addMember(User user, String role)` — creates and adds project member
5. **Column Updates:**
   - `complexityDescription`: New field, `@Column(length = 500)`
   - `complexityRating`: Changed from enum to String, `@Column(length = 20)`

**New Field Example:**
```java
@OneToMany(mappedBy = "project", cascade = CascadeType.ALL, orphanRemoval = true)
private List<ProjectMember> members = new ArrayList<>();

public Set<User> getTeamUsers() {
    return members.stream().map(ProjectMember::getUser).collect(Collectors.toSet());
}

public void addMember(User user, String role) {
    ProjectMember member = new ProjectMember(this, user, role);
    members.add(member);
}
```

**Reason:** Explicit join entity (`ProjectMember`) allows storing additional metadata (e.g., `member_role`) on the relationship without polluting the User entity.

---

### 3. **src/main/java/nl/witteveenbos/wbpp/service/ProjectService.java**

**Changes:**
1. **Updated method:** Replaced `project.getTeamMembers()` → `project.getMembers()`
2. **Removed member logic:** Uses new `ProjectMember` entity instead of direct many-to-many
3. **Example method update:**

**Before:**
```java
project.getTeamMembers().removeIf(u -> u.getId().equals(userId));
```

**After:**
```java
project.getMembers().removeIf(m -> m.getUser().getId().equals(userId));
project.addMember(newUser, "TEAM_MEMBER");
```

**Reason:** Reflects the domain model change from `@ManyToMany` to explicit join entity.

---

### 4. **src/main/resources/application.yml**

**Changes (if present):**
- **Flyway location:** Ensure it points to `classpath:db/migration` (standard Maven location)
- **Datasource defaults:**
  ```yaml
  spring:
    datasource:
      url: jdbc:postgresql://localhost:5433/wbpp
      username: wbpp_user
      password: wbpp_pass
    flyway:
      locations: classpath:db/migration
  ```
- **JPA properties:**
  ```yaml
  spring:
      jpa:
        hibernate:
          ddl-auto: validate  # Flyway manages schema, Hibernate validates
  ```

**Reason:** Configures Spring Data JPA and Flyway to point to Docker DB and migration location. DDL mode set to `validate` (not `create`) because Flyway manages schema creation.

---

## Files Removed

### 1. **Docker-related .gitignore entries** (cleaned up)
Removed lines like:
```
.docker/
docker-compose.local.yml
Dockerfile.old
```

**Reason:** New setup uses committed `docker-compose.yml` and `Dockerfile` (no legacy Docker files).

---

## Database Schema

### Entity Relationship Diagram (High-Level)

```
┌─────────────┐
│   users     │
├─────────────┤
│ id (PK)     │
│ username ✓  │
│ full_name   │
│ email ✓     │
│ role        │
│ active      │
│ created_at  │
└─────────────┘
      ▲
      │ 1:M
      │
      ├──────┐
      │      │
      │      └─────────────────────┐
      │                            │
┌─────┴──────────────────────┐  ┌──┴─────────────────────┐
│    project_members         │  │   projects             │
├────────────────────────────┤  ├────────────────────────┤
│ project_id (FK, PK)        │  │ id (PK)                │
│ user_id (FK, PK)           │  │ code ✓                 │
│ member_role                │  │ name                   │
└────────────────────────────┘  │ short_name             │
                                │ description (500)      │
                                │ complexity_rating (20) │
                                │ complexity_description │
                                │ phase                  │
                                │ project_type           │
                                │ client_id (FK)         │
                                │ lead_user_id (FK)      │
                                │ budget                 │
                                │ budget_spent           │
                                │ created_at             │
                                │ updated_at             │
                                │ closed_at              │
                                │ closed_by_id (FK)      │
                                └────────────────────────┘
                                         │
                                         │ 1:M
                    ┌────────────────────┼────────────────────┐
                    │                    │                    │
        ┌───────────┴──────┐  ┌──────────┴────────┐  ┌────────┴────────┐
        │ project_tasks    │  │ update_logs       │  │ project_risks   │
        ├──────────────────┤  ├───────────────────┤  ├─────────────────┤
        │ id (PK)          │  │ id (PK)           │  │ id (PK)         │
        │ project_id (FK)  │  │ project_id (FK)   │  │ project_id (FK) │
        │ title            │  │ author_id (FK)    │  │ description     │
        │ description      │  │ content           │  │ severity        │
        │ assignee_id (FK) │  │ created_at        │  │ created_at      │
        │ done             │  └───────────────────┘  └─────────────────┘
        │ completed_at     │
        └──────────────────┘
```

### Column Details (Key Tables)

#### **projects**
| Column | Type | Constraint | Notes |
|--------|------|-----------|-------|
| id | BIGSERIAL | PK | Auto-increment |
| code | INTEGER | NOT NULL UNIQUE | Project identifier (e.g., 10001) |
| name | VARCHAR(300) | NOT NULL | Full project name |
| short_name | VARCHAR(50) | NULL | Abbreviated name |
| description | VARCHAR(500) | NULL | **MAX 500 chars** ✅ |
| complexity_description | VARCHAR(500) | NULL | **MAX 500 chars** ✅ Complexity notes |
| complexity_rating | VARCHAR(20) | NULL | **Changed from SMALLINT** ✅ E.g., "MEDIUM", "HIGH" |
| phase | phase_type | NOT NULL DEFAULT 'NEW_REQUEST' | Project lifecycle stage |
| project_type | project_type_enum | NULL | COMPLEX or NON_COMPLEX |
| country | VARCHAR(100) | NULL | Project location |
| client_id | BIGINT | FK clients(id) | NULL = internal project |
| lead_user_id | BIGINT | FK users(id) | Project manager/lead |
| budget | NUMERIC(14,2) | NULL | Allocated budget |
| budget_spent | NUMERIC(14,2) | NOT NULL DEFAULT 0 | Actual spending |
| created_at | TIMESTAMP | NOT NULL DEFAULT NOW() | UTC creation time |
| updated_at | TIMESTAMP | NULL | Last modification time |
| closed_at | TIMESTAMP | NULL | Project closure date |
| closed_by_id | BIGINT | FK users(id) | User who closed project |

#### **project_members**
| Column | Type | Constraint | Notes |
|--------|------|-----------|-------|
| project_id | BIGINT | PK, FK projects(id) ON DELETE CASCADE | |
| user_id | BIGINT | PK, FK users(id) | |
| member_role | VARCHAR(30) | NOT NULL DEFAULT 'TEAM_MEMBER' | E.g., "TEAM_MEMBER", "LEAD" |

**Primary Key:** Composite `(project_id, user_id)` — ensures each user appears once per project.

#### **users**
| Column | Type | Constraint | Notes |
|--------|------|-----------|-------|
| id | BIGSERIAL | PK | Auto-increment |
| username | VARCHAR(100) | NOT NULL UNIQUE | Login name |
| full_name | VARCHAR(200) | NOT NULL | Display name |
| email | VARCHAR(200) | NOT NULL UNIQUE | Email address |
| password_hash | VARCHAR(255) | NOT NULL | Bcrypt or similar hash |
| role | user_role | NOT NULL DEFAULT 'PROJECT_LEADER' | Enum: PROJECT_LEADER, DIRECTOR, TEAM_MEMBER |
| active | BOOLEAN | NOT NULL DEFAULT TRUE | Account status |
| created_at | TIMESTAMP | NOT NULL DEFAULT NOW() | UTC creation |

---

## Setup and Deployment

### Prerequisites

- **Docker & Docker Compose**: Version 20.10+ with Compose v2
- **Git**: For cloning/pulling code
- **Maven** (optional if only running in Docker): 3.9.5+
- **Java 21** (optional if only running in Docker)

### Initial Setup (First Time)

#### Step 1: Clone/Pull Repository
```bash
cd /path/to/HBO\ ICT/15
git pull origin main  # or git clone <repo>
```

#### Step 2: Build and Start Containers
```bash
docker compose down  # Clean up if re-running
docker compose up -d --build
```

**What happens:**
1. Pulls `postgres:16-alpine` and `maven:3.9.5-eclipse-temurin-21` images
2. Builds Docker image for `15-app-1` using Dockerfile
   - Maven compiles Java code to JAR
   - JAR copied to lightweight JRE container
3. Starts `15-db-1` (PostgreSQL)
4. Waits for database health check (5 retries, 10s intervals)
5. Starts `15-app-1` (Spring Boot) which:
   - Connects to database
   - Flyway auto-runs migrations V0 → V1 → V2
   - Creates all tables, enums, indexes
   - Seeds demo project if first run
   - Starts Tomcat on port 8080

**Expected Output:**
```
[+] Running 2/2
 ✓ Network 15_default  Created
 ✓ Container 15-db-1   Started
 ✓ Container 15-app-1  Started
```

#### Step 3: Verify Services
```bash
docker compose ps
```

**Output (all services healthy):**
```
NAME       IMAGE                COMMAND                  SERVICE   STATUS           PORTS
15-db-1    postgres:16-alpine   docker-entrypoint.s…    db        Up (healthy)     0.0.0.0:5433→5432/tcp
15-app-1   15-app               java -jar /app/app.jar  app       Up 1 second      0.0.0.0:8080→8080/tcp
```

#### Step 4: Verify Database
```bash
docker exec -i 15-db-1 psql -U wbpp_user -d wbpp \
  -c "SELECT table_name FROM information_schema.tables WHERE table_schema='public';"
```

**Expected tables (13 rows):**
```
closure_checklist
clients
evaluations
lessons
project_documents
project_members
project_partners
project_risks
project_tasks
projects
users
update_logs
flyway_schema_history
```

### Subsequent Runs (Restart)

```bash
# Start services (assumes image already built)
docker compose up -d

# Stop services
docker compose down

# View logs (all)
docker compose logs

# View logs (specific service)
docker compose logs 15-db-1
docker compose logs 15-app-1

# Rebuild + restart (e.g., after code changes)
docker compose down
docker compose up -d --build
```

### Development: Running Locally (Without Docker)

If you prefer local development:

1. **Start PostgreSQL** (e.g., pgAdmin, local install, or docker run):
   ```bash
   docker run -d --name wbpp-db \
     -e POSTGRES_DB=wbpp \
     -e POSTGRES_USER=wbpp_user \
     -e POSTGRES_PASSWORD=wbpp_pass \
     -p 5432:5432 \
     postgres:16-alpine
   ```

2. **Update application.yml** to point to local DB:
   ```yaml
   spring:
     datasource:
       url: jdbc:postgresql://localhost:5432/wbpp
       username: wbpp_user
       password: wbpp_pass
   ```

3. **Compile and run** with Maven:
   ```bash
   cd /path/to/project
   mvn clean compile
   mvn spring-boot:run
   ```

   Or directly:
   ```bash
   mvn clean package
   java -jar target/wbpp-0.1.0-SNAPSHOT.jar
   ```

---

## Migration Flow (Flyway)

### Flyway Overview

**Flyway** is a database migration tool that:
- Tracks applied migrations in `flyway_schema_history` table
- Executes pending migrations in order (V0, V1, V2, ...)
- Prevents re-running already applied migrations
- Ensures consistent schema across environments

### Migration Files

Stored in: `src/main/resources/db/migration/`

**Naming Convention:** `V<number>__<description>.sql`
- `V0__create_enums.sql` → 1st migration
- `V1__init_schema.sql` → 2nd migration
- `V2__speed_data.sql` → 3rd migration

### Execution Flow on Startup

When Spring Boot starts, **Spring Boot Flyway autoconfiguration:**

1. **Detects** `src/main/resources/db/migration/` on classpath
2. **Validates** each `.sql` file
3. **Compares** applied migrations (from `flyway_schema_history`) vs. pending
4. **Executes** pending migrations in ascending version order:
   ```
   V0 (enums) → V1 (schema) → V2 (seed data)
   ```
5. **Records** execution details in `flyway_schema_history`
6. **Fails** if:
   - Migration file has syntax error
   - Version already exists with different content (checksum mismatch)
   - SQL execution error (e.g., foreign key constraint violation)

### Checking Migration Status

**View applied migrations:**
```bash
docker exec -i 15-db-1 psql -U wbpp_user -d wbpp \
  -c "SELECT version, description, success, installed_on FROM flyway_schema_history ORDER BY version;"
```

**Expected Output:**
```
version | description      | success | installed_on
--------+------------------+---------+---------------------
      0 | create_enums     | t       | 2026-05-03 09:18:07
      1 | init_schema      | t       | 2026-05-03 09:18:08
      2 | speed_data       | t       | 2026-05-03 09:18:09
```

### Re-Running Migrations (Clean Database)

If you need to reset the database:

```bash
# Option 1: Stop, remove volume, restart (loses data)
docker compose down -v
docker compose up -d --build

# Option 2: Manually drop and recreate (in container)
docker exec -i 15-db-1 psql -U postgres -d postgres -c "DROP DATABASE wbpp;"
# Then restart containers
docker compose down
docker compose up -d
```

---

## Configuration Details

### Docker Compose Environment

| Variable | Value | Purpose |
|----------|-------|---------|
| `POSTGRES_DB` | `wbpp` | Database name |
| `POSTGRES_USER` | `wbpp_user` | DB user (non-superuser) |
| `POSTGRES_PASSWORD` | `wbpp_pass` | DB password |
| `SPRING_DATASOURCE_URL` | `jdbc:postgresql://db:5432/wbpp` | App → DB connection (container network) |
| `SPRING_DATASOURCE_USERNAME` | `wbpp_user` | App auth to DB |
| `SPRING_DATASOURCE_PASSWORD` | `wbpp_pass` | App password for DB |

### Application Properties (application.yml)

**Standard configuration:**
```yaml
spring:
  application:
    name: wbpp
  
  datasource:
    url: jdbc:postgresql://localhost:5433/wbpp  # Local dev: 5433; Docker: 5432
    username: wbpp_user
    password: wbpp_pass
    driverClassName: org.postgresql.Driver
  
  jpa:
    database-platform: org.hibernate.dialect.PostgreSQL10Dialect
    hibernate:
      ddl-auto: validate  # Flyway manages schema
    show-sql: false
  
  flyway:
    locations: classpath:db/migration
    out-of-order: false
```

### Port Mappings (Docker Compose)

| Service | Container Port | Host Port | URL |
|---------|--------|-----------|-----|
| PostgreSQL | 5432 | 5433 | `jdbc:postgresql://localhost:5433/wbpp` |
| Spring Boot | 8080 | 8080 | `http://localhost:8080` |

**Why 5433?** Port 5432 (standard PostgreSQL) was already in use on the host. Mapping to 5433 avoids conflict.

### JVM and Java Configuration

| Setting | Value | Notes |
|---------|-------|-------|
| Java Version | 21 | LTS release, supported until 2031 |
| Maven Version | 3.9.5 | Latest stable version |
| Docker Base | `eclipse-temurin:21-jre` | Lightweight official JRE image |
| Spring Boot | 3.2.5 | Latest 3.2.x release |

---

## Running the Application

### Via Docker Compose (Recommended)

```bash
# Start
docker compose up -d

# View logs (real-time)
docker compose logs -f 15-app-1

# Stop
docker compose down

# Full restart
docker compose restart
```

### Via Maven (Local Development)

```bash
# Clean build and package
mvn clean package

# Run via Spring Boot plugin
mvn spring-boot:run

# Or run JAR directly
java -jar target/wbpp-0.1.0-SNAPSHOT.jar
```

### Accessing the Application

| Service | URL |
|---------|-----|
| Spring Boot API | `http://localhost:8080` |
| PostgreSQL (psql) | `localhost:5433` (username: `wbpp_user`) |
| pgAdmin (if running) | `http://localhost:5050` |

---

## Verification

### 1. Services Running

```bash
docker compose ps
```

All services should show status `Up`.

### 2. Database Connectivity

```bash
docker exec -i 15-db-1 psql -U wbpp_user -d wbpp -c "SELECT NOW();"
```

**Expected Output:**
```
             now              
-------------------------------
 2026-05-03 09:18:10.123456+00
```

### 3. Tables Created

```bash
docker exec -i 15-db-1 psql -U wbpp_user -d wbpp \
  -c "SELECT count(*) FROM information_schema.tables WHERE table_schema='public';"
```

**Expected:** `13` (13 tables including `flyway_schema_history`)

### 4. Migrations Applied

```bash
docker exec -i 15-db-1 psql -U wbpp_user -d wbpp \
  -c "SELECT count(*) FROM flyway_schema_history WHERE success=true;"
```

**Expected:** `3` (V0, V1, V2 all successful)

### 5. Demo Project Seeded

```bash
docker exec -i 15-db-1 psql -U wbpp_user -d wbpp \
  -c "SELECT id, code, name FROM projects LIMIT 1;"
```

**Expected Output:**
```
 id | code  |     name     
----+-------+--------------
  1 | 10001 | Demo Project
```

### 6. Spring Boot Startup

```bash
docker compose logs 15-app-1 | grep -i "started"
```

**Expected (final line):**
```
15-app-1  | Started WbppApplication in X.XXX seconds
```

---

## Troubleshooting

### Database Connection Refused
**Issue:** `FATAL: connection refused (127.0.0.1:5433)`

**Solutions:**
1. Verify container is running: `docker compose ps`
2. Check host port: `netstat -aon | findstr ":5433"` (Windows) or `lsof -i :5433` (Unix)
3. Restart services: `docker compose down && docker compose up -d`

### Flyway Migration Failed
**Issue:** `ERROR: process ... failed: Unknown type`

**Solutions:**
1. Verify migration order (V0 before V1)
2. Check SQL syntax in migration files
3. View full error: `docker compose logs 15-app-1 | grep -A 10 "ERROR"`
4. Reset DB: `docker compose down -v && docker compose up -d`

### Maven Build Fails in Docker
**Issue:** `Unable to find main class`

**Solution:** Ensure `<start-class>` is set in `pom.xml` properties:
```xml
<start-class>nl.witteveenbos.wbpp.WbppApplication</start-class>
```

### Port Already in Use
**Issue:** `bind: address already in use`

**Solutions:**
1. Find process using port: `lsof -i :5433` or `netstat -aon | findstr ":5433"`
2. Kill process: `kill -9 <PID>` or change host port in docker-compose.yml
3. Use different port: Change `5433:5432` to `5434:5432`

---

## Summary

| Component | Technology | Version |
|-----------|-----------|---------|
| **Database** | PostgreSQL | 16 Alpine |
| **ORM** | Spring Data JPA / Hibernate | 6.2.x |
| **Migrations** | Flyway | 9.22.3 |
| **Runtime** | Spring Boot | 3.2.5 |
| **Java** | OpenJDK | 21 LTS |
| **Build** | Maven | 3.9.5 |
| **Containerization** | Docker + Compose | Latest |

### Key Files
- `docker-compose.yml` — Container orchestration
- `Dockerfile` — Multi-stage build definition
- `src/main/resources/db/migration/V*.sql` — Flyway scripts
- `pom.xml` — Maven configuration with `<start-class>`
- `application.yml` — Spring Boot properties


**Ready for:** API development, integration tests, deployment.

---

**Document Version:** 1.0  
**Last Updated:** May 3, 2026  
**Author:** WBPP Development Team
