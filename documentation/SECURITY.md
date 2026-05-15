# Security Documentation

## Overview

This backend uses JWT authentication. After login, the server returns a token. The frontend sends that token back on protected requests.

---

## Login Flow

1. The user sends username and password to `POST /api/auth/login`.
2. Spring Security checks the password against the bcrypt hash in the database.
3. If the login is valid, the backend creates a JWT token.
4. The response includes the token and a few user fields.

Example request:

```bash
POST /api/auth/login
Content-Type: application/json

{
  "username": "j.bakker",
  "password": "password123"
}
```

Example response:

```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "userId": 1,
  "username": "j.bakker",
  "fullName": "John Bakker",
  "email": "john.bakker@wbpp.nl",
  "role": "DIRECTOR"
}
```

---

## Token Details

The JWT contains:

| Part | Meaning |
|------|---------|
| Subject | The username |
| Expiry | 8 hours by default |
| Signing | HS256 |

The token is signed, not encrypted. That means the server can verify it, but the content is still readable.

---

## How To Use The Token

Send it in the `Authorization` header:

```bash
Authorization: Bearer <TOKEN>
```

Example:

```javascript
await fetch('http://localhost:8080/api/projects', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${token}`
  },
  body: JSON.stringify({})
});
```

---

## Protected Routes

Everything under `/api/auth/**` is open.

Everything else is protected and needs a valid JWT.

Current example:

| Endpoint | Access |
|----------|--------|
| `POST /api/auth/login` | Open |
| `POST /api/projects` | Protected |

---

## User Roles

The app knows these roles:

| Role | Meaning |
|------|---------|
| `DIRECTOR` | Highest access level |
| `PROJECT_LEADER` | Leads projects |
| `TEAM_MEMBER` | Regular team user |

The role is already included in the login response and JWT claims. Fine-grained role checks can be added later with `@PreAuthorize`.

---

## Password Security

- Passwords are stored as bcrypt hashes.
- The encoder strength is 12.
- Plain text passwords are never stored in the database.

Seeded development users:

- `j.bakker` / `password123`
- `s.visser` / `password123`
- `m.hassan` / `password123`

---

## Key Classes

- `src/main/java/nl/witteveenbos/wbpp/controller/AuthController.java` - login endpoint
- `src/main/java/nl/witteveenbos/wbpp/security/JwtService.java` - token creation and validation
- `src/main/java/nl/witteveenbos/wbpp/security/JwtFilter.java` - reads Bearer tokens on each request
- `src/main/java/nl/witteveenbos/wbpp/security/SecurityConfig.java` - security rules and route protection
- `src/main/java/nl/witteveenbos/wbpp/security/EncoderConfig.java` - bcrypt password encoder

---

## Smoke Tests

Run the auth smoke test with:

```bash
mvn test -Dtest=AuthControllerTest
```

The test checks:

1. valid login returns a token
2. invalid login is rejected
3. protected route without token is rejected
4. protected route with token is accepted

---

## Environment Variables

Use these names for JWT settings:

- `WBPP_JWT_SECRET`
- `WBPP_JWT_EXPIRY_HOURS`

Docker Compose already passes those variables through.
