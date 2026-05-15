# WBPP Backend — Quick Reference Guide

**Date:** May 3, 2026  
**Project:** Witteveen+Bos Project Portal (WBPP)

---

## Common Commands

### Start Services
```bash
docker compose up -d
# or rebuild if code changed:
docker compose up -d --build
```

### View Status
```bash
docker compose ps
```

### View Logs
```bash
# All services
docker compose logs

# Specific service (real-time)
docker compose logs -f 15-app-1
docker compose logs -f 15-db-1

# Last N lines
docker compose logs --tail=50
```

### Stop Services
```bash
docker compose down
```

### Full Restart
```bash
docker compose down
docker compose up -d --build
```

### Reset Database (Clean)
```bash
docker compose down -v  # -v removes named volumes
docker compose up -d --build
```

---

## Database Access

### Via Docker (psql)
```bash
docker exec -i 15-db-1 psql -U wbpp_user -d wbpp
```

### Common Queries

**List all tables:**
```bash
docker exec -i 15-db-1 psql -U wbpp_user -d wbpp -c "\dt public.*"
```

**Count records:**
```bash
docker exec -i 15-db-1 psql -U wbpp_user -d wbpp -c "SELECT count(*) FROM projects;"
```

**View migration history:**
```bash
docker exec -i 15-db-1 psql -U wbpp_user -d wbpp \
  -c "SELECT version, description, installed_on FROM flyway_schema_history;"
```

**View demo project:**
```bash
docker exec -i 15-db-1 psql -U wbpp_user -d wbpp \
  -c "SELECT id, code, name, complexity_rating, phase FROM projects;"
```

---

## Development Workflow

### Code Changes → Rebuild → Restart
```bash
# 1. Edit code (e.g., src/main/java/.../Controller.java)
# 2. Rebuild and restart
docker compose down
docker compose up -d --build

# 3. Check logs for errors
docker compose logs -f 15-app-1
```

### New Migration? Add File & Restart
```bash
# 1. Create new migration file: src/main/resources/db/migration/V3__<description>.sql
# 2. Restart (Flyway auto-detects and runs new migration)
docker compose restart 15-app-1

# 3. Verify in logs
docker compose logs 15-app-1 | grep "V3"
```

### Local Development (Without Docker)

**Start local Postgres:**
```bash
docker run -d --name wbpp-db \
  -e POSTGRES_DB=wbpp \
  -e POSTGRES_USER=wbpp_user \
  -e POSTGRES_PASSWORD=wbpp_pass \
  -p 5432:5432 \
  postgres:16-alpine
```

**Update application.yml to use localhost:5432**

**Run Spring Boot:**
```bash
mvn clean compile spring-boot:run
```

---

## Accessing Services

| Service | URL | Credentials |
|---------|-----|-------------|
| Spring Boot API | `http://localhost:8080` | (if auth required) |
| PostgreSQL | `localhost:5433` | `wbpp_user` / `wbpp_pass` |
| pgAdmin | `http://localhost:5050` | (if running separately) |

---

## Connectivity Map

```
┌─────────────────────────────────────┐
│  Docker Host (Windows/Mac/Linux)    │
├─────────────────────────────────────┤
│                                     │
│ ┌─────────────────────────────────┐ │
│ │  Docker Network (bridge)        │ │
│ ├─────────────────────────────────┤ │
│ │                                 │ │
│ │  ┌──────────────────────────┐   │ │
│ │  │  15-db-1 (PostgreSQL)    │   │ │
│ │  │  Container Port: 5432    │   │ │
│ │  └──────────────────────────┘   │ │
│ │            ↓                     │ │
│ │  ┌──────────────────────────┐   │ │
│ │  │  15-app-1 (Spring Boot)  │   │ │
│ │  │  Container Port: 8080    │   │ │
│ │  └──────────────────────────┘   │ │
│ │                                 │ │
│ └─────────────────────────────────┘ │
│            ↓                         │
│  Host Port Mapping:                 │
│    5433 ←→ Container 5432 (DB)      │
│    8080 ←→ Container 8080 (App)     │
│                                     │
└─────────────────────────────────────┘
```

**From Host Machine:**
- Connect to PostgreSQL: `localhost:5433`
- Connect to Spring Boot: `localhost:8080`

**From App Container:**
- Connect to PostgreSQL: `db:5432` (Docker DNS resolution)

---

## File Structure

```
project-root/
├── docker-compose.yml          ← Orchestration
├── Dockerfile                  ← Multi-stage build
├── pom.xml                     ← Maven config (with start-class)
├── src/
│   └── main/
│       ├── java/
│       │   └── nl/witteveenbos/wbpp/
│       │       ├── WbppApplication.java     ← Spring Boot entry point (ADDED)
│       │       ├── domain/
│       │       │   ├── Project.java         ← MODIFIED (complexity_rating, members)
│       │       │   ├── ProjectMember.java   ← Join entity
│       │       │   └── ...
│       │       ├── service/
│       │       │   ├── ProjectService.java  ← MODIFIED (updated to use ProjectMember)
│       │       │   └── ...
│       │       └── ...
│       └── resources/
│           ├── application.yml
│           └── db/
│               └── migration/
│                   ├── V0__create_enums.sql     ← ADDED
│                   ├── V1__init_schema.sql      ← ADDED
│                   └── V2__speed_data.sql       ← ADDED
├── documentation/
│   ├── MIGRATION_AND_SETUP.md              ← Full documentation (THIS FILE)
│   ├── QUICK_REFERENCE.md                  ← Quick reference (YOU ARE HERE)
│   ├── COD.md
│   ├── CodingStandard.md
│   ├── DOD.md
│   ├── wbpp-schema.dbml
│   └── ...
└── target/
    ├── classes/
    └── wbpp-0.1.0-SNAPSHOT.jar
```

---

## Checking Health

### All Services Up?
```bash
docker compose ps
# All rows should show "Up"
```

### Database Responding?
```bash
docker exec -i 15-db-1 psql -U wbpp_user -d wbpp -c "SELECT 'OK';"
# Output: OK
```

### App Started Correctly?
```bash
docker compose logs 15-app-1 | tail -20
# Look for: "Started WbppApplication in X.XXX seconds"
```

### Migrations Applied?
```bash
docker exec -i 15-db-1 psql -U wbpp_user -d wbpp \
  -c "SELECT count(*) as migration_count FROM flyway_schema_history WHERE success;"
# Output: 3 (V0, V1, V2)
```

---

## Common Issues & Fixes

| Issue | Cause | Fix |
|-------|-------|-----|
| `connection refused` | DB not running or wrong port | `docker compose up -d && docker compose ps` |
| `Unable to find main class` | Missing `<start-class>` in pom.xml | Check pom.xml has `<start-class>nl.witteveenbos.wbpp.WbppApplication</start-class>` |
| `port already in use` | Something using 5433 or 8080 | `netstat -aon \| findstr ":5433"` then kill process or change docker-compose.yml |
| `Flyway: Unable to obtain a connection` | DB password wrong or service not healthy | Check `POSTGRES_PASSWORD` in docker-compose.yml, wait for health check |
| `No tables found` | Migrations failed or not run | `docker exec -i 15-db-1 psql -U wbpp_user -d wbpp -c "SELECT * FROM flyway_schema_history;"` |

---

## Environment Variables (Docker Compose)

| Name | Value | Where |
|------|-------|-------|
| `POSTGRES_DB` | `wbpp` | `docker-compose.yml` |
| `POSTGRES_USER` | `wbpp_user` | `docker-compose.yml` |
| `POSTGRES_PASSWORD` | `wbpp_pass` | `docker-compose.yml` |
| `SPRING_DATASOURCE_URL` | `jdbc:postgresql://db:5432/wbpp` | `docker-compose.yml` |
| `SPRING_DATASOURCE_USERNAME` | `wbpp_user` | `docker-compose.yml` |
| `SPRING_DATASOURCE_PASSWORD` | `wbpp_pass` | `docker-compose.yml` |

---

## Migration Reference

### V0 — Create Enums
**File:** `V0__create_enums.sql`

Creates PostgreSQL ENUM types:
- `user_role` (PROJECT_LEADER, DIRECTOR, TEAM_MEMBER)
- `phase_type` (NEW_REQUEST, PROPOSAL, EXECUTION, EVALUATION, DONE)
- `project_type_enum` (COMPLEX, NON_COMPLEX)
- `severity_type` (HIGH, MEDIUM, LOW)
- `lesson_type_enum` (WENT_WELL, WENT_WRONG, IMPROVEMENT)

### V1 — Init Schema
**File:** `V1__init_schema.sql`

Creates 12 tables:
- users, clients, projects
- project_members (join table)
- project_tasks, update_logs, project_risks
- project_documents, evaluations, lessons
- project_partners, closure_checklist

Key changes vs. old schema:
- `projects.description`: VARCHAR(500) 
- `projects.complexity_description`: VARCHAR(500)  NEW
- `projects.complexity_rating`: VARCHAR(20)  (was SMALLINT)

### V2 — Seed Data
**File:** `V2__speed_data.sql`

Idempotent operations:
- Creates demo project if none exist (Code: 10001)
- Links all existing users to first project as TEAM_MEMBER
- Auto-assigns first user as project lead (if not set)

---

## Performance Notes

### Indexes Created (V1)
```sql
CREATE INDEX idx_projects_code         ON projects(code);
CREATE INDEX idx_projects_phase        ON projects(phase);
CREATE INDEX idx_projects_lead         ON projects(lead_user_id);
CREATE INDEX idx_tasks_project         ON project_tasks(project_id);
CREATE INDEX idx_tasks_assignee        ON project_tasks(assignee_id);
CREATE INDEX idx_logs_project          ON update_logs(project_id);
CREATE INDEX idx_lessons_project       ON lessons(project_id);
CREATE INDEX idx_lessons_type          ON lessons(lesson_type);
```

**Improves queries by:**
- Fast project lookup by code
- Fast filtering by phase or lead user
- Fast task queries by project or assignee
- Fast audit trail queries

---

## Useful Links

- PostgreSQL 16 Docs: https://www.postgresql.org/docs/16/
- Flyway Documentation: https://flywaydb.org/
- Spring Data JPA: https://spring.io/projects/spring-data-jpa
- Docker Compose Docs: https://docs.docker.com/compose/

---

**Quick Reference Version:** 1.0  
**Last Updated:** May 3, 2026

