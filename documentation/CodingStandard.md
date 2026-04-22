# Code Standards

## 1. General Formatting
- Use tabs for indentation.
- Keep lines clear.
- Add spaces around operators (a + b).
- Do not mix tabs and spaces.
- Keep a consistent quote style (' ' or " ").

---

## 2. Naming and Structure
- Use camelCase for variables and functions.
- Use PascalCase for components and classes.
- Use UPPER_SNAKE_CASE for constants.
- Keep folder structures concise and consistent.
- Group files by feature where possible.
- Keep one main purpose per file.
- Name files according to their primary export.
- Avoid unclear abbreviations in names.
- Booleans use prefix with is/has (isLoading, hasPermission)

---

## 3. Frontend Rules
- Keep React components pure and predictable.
- Keep Tailwind classes organized (layout, spacing, color).
- Avoid large logic blocks inside .react files.
- Use react stores for shared state.
- Keep components small, reusable, and declarative.
- Use consistent and descriptive names for props.
- Prefer derived state or helper functions over unnecessary reactivity ($:).

---

## 4. Backend Rules
- Do not put business logic directly inside Express routes.
- Routes should call controller or service functions.
- Always use async/await for async code.
- Use centralized error-handling middleware.
- Never silently catch or ignore errors.
- With Sequelize:
    - Do not skip validation.
    - Do not silently swallow database errors.
    - Use parameterized queries or ORM methods, not raw concatenated SQL.
- Keep controllers simple; put complex logic in services or helpers.
- Separate models, controllers, services, and utility modules in different package.

---

## 5. Imports and Cleanup
- Keep imports sorted and grouped (external, internal, relative).
- Delete unused imports.
- Remove unused variables and dead code.
- Do not leave large commented-out blocks in the repository.
- Do not push console.log or debug output to the main branch.
- Use clear and consistent import names.

---

## 6. Quality and Git
- Run a formatter (e.g. Prettier, ESLint) before committing.
- Run tests before committing.
- Keep .env files out of the repository.
- Provide a .env.example showing required environment variables.
- Review diffs before committing.
- Use meaningful commit messages, for example:
    - feat: add user registration flow
    - fix: correct login validation
    - chore: update dependencies
- Use feature branches for changes.
- Do not push directly to main.

---

## 7. Documentation
- Write comments only where they add value (do not explain the obvious).
- Document important modules, functions, and complex logic.
- Keep project README files accurate and up to date.
- Document backend endpoints (route, method, request body, response, errors).
- Use inline documentation (JSDoc or similar) for non-trivial APIs.

---

## 8. Error Handling
- Do not leave unhandled promise rejections.
- Return clear and consistent error responses from APIs.
- Do not leak internal details (stack traces, SQL, secrets) to clients.
- Use structured error objects (status code, message, optional details).
- Log errors through a dedicated logger instead of random console.error calls.
- Do not expose stack traces in production environments.

---

## 9. Security Standards
- Validate all incoming input.
- Sanitize user-supplied strings where necessary.
- Use HTTPS in production.
- Never log sensitive data such as passwords or tokens.
- Prevent SQL injection by using ORM bindings or prepared statements.
- Keep dependencies updated and run security/audit tools regularly.
- Store secrets only in environment variables or secret managers.
- Configure CORS explicitly and avoid overly permissive defaults.

---

## 10. Performance
- Avoid unnecessary computations or heavy work in hot paths.
- Use caching where it makes sense (database results, expensive operations).
- Keep frontend bundle size as small as possible; remove unused dependencies.
- Avoid blocking the Node.js event loop with long-running synchronous code.
- Use pagination or streaming for large data sets.

---