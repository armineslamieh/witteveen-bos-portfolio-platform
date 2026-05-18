# Local test credentials

These accounts are seeded by `V2__seed_data.sql` for local development. All passwords are the same test password (hashed in the database).

- **Username:** `j.bakker` - **Role:** DIRECTOR - **Password:** `password123`
- **Username:** `s.visser` - **Role:** PROJECT_LEADER - **Password:** `password123`
- **Username:** `m.hassan` - **Role:** TEAM_MEMBER - **Password:** `password123`
- **Username:** `a.vermeulen` - **Role:** DEPARTMENT_LEADER - **Password:** `password123`

API / UI endpoints (local Docker compose)

- Frontend: http://localhost:3000
- Backend API: http://localhost:8080
- Login endpoint: `POST /api/auth/login` (JSON: `{ "username": "<username>", "password": "<password>" }`)

Quick curl example:

```bash
curl -s -X POST http://localhost:8080/api/auth/login \
  -H 'Content-Type: application/json' \
  -d '{"username":"s.visser","password":"password123"}'
```

Response contains a JWT `token` and user info. Use that token in the `Authorization: Bearer <token>` header for API requests or set it in the frontend app's localStorage as `token` and `user` (JSON) for the UI.

Notes:
- These are development/test credentials only. Do not commit production secrets here.
- If you reset the database volume, seeds will be re-applied and these accounts will exist again.
