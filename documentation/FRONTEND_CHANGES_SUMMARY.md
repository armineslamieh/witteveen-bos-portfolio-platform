# WBPP Frontend Changes Summary

**Date:** May 14, 2026  
**Scope:** Frontend approval workflow, routing, API integration, and role-based access control

---

## Overview

This document summarizes the frontend work added to support the phase approval workflow in the WBPP application. The frontend now includes typed API integration, approval review pages, project detail workflow actions, protected routing, and sidebar updates for role-based navigation.

## What Was Added

### 1. Type Definitions

#### `src/types/approval.ts`
- Added the shared approval domain model for the frontend.
- Defines approval statuses, phase values, risk input structures, approval request payloads, and the authenticated user shape.
- These types are used across API calls, hooks, components, and route guards.

### 2. Authentication State

#### `src/store/authStore.ts`
- Added a Zustand store for auth state.
- Persists the JWT token and user data in `localStorage`.
- Provides helpers for authentication checks and role checks.

### 3. API Client

#### `src/api/client.ts`
- Added a shared Axios client.
- Automatically attaches the JWT bearer token to requests.
- Handles `401 Unauthorized` responses by logging the user out and redirecting to `/login`.

### 4. API Wrappers

#### `src/api/approvals.ts`
- Added approval workflow API helpers.
- Covers pending approvals, approve, reject, approval history, and approval request actions.

#### `src/api/projects.ts`
- Added project API helpers used by the detail page and project list.

### 5. React Query Hooks

#### `src/hooks/useApprovals.ts`
- Added TanStack Query hooks for approval data.
- Provides cached fetching for pending approvals and project history.
- Provides mutations for approve, reject, and request-approval flows.
- Invalidates related queries after successful mutations.

#### `src/hooks/useProjects.ts`
- Added hooks for fetching a single project and all projects.

### 6. Approval UI Components

#### `src/components/approvals/ComplexityPreview.tsx`
- Shows a live complexity badge while entering initial risks.

#### `src/components/approvals/InitialRiskForm.tsx`
- Lets department leaders add initial risks when approving the first phase transition.
- Supports validation and dynamic add/remove behavior.

#### `src/components/approvals/ApprovalActionModal.tsx`
- Modal for approve/reject actions.
- Supports comments and initial risk entry when required.

#### `src/components/approvals/ApprovalCard.tsx`
- Card view for each pending approval request.

#### `src/components/approvals/ApprovalHistoryList.tsx`
- Expandable list for approved and rejected requests.

#### `src/components/approvals/ApprovalStatusBanner.tsx`
- Banner shown on project detail pages to summarize the latest approval state.

### 7. Pages

#### `src/pages/ApprovalsPage.tsx`
- New approvals inbox page for `DEPARTMENT_LEADER` users.
- Shows pending approvals, approval history, and action modal integration.

#### `src/pages/ProjectDetailPage.tsx`
- Integrated approval status, approval history, and request-approval action into the project detail view.

### 8. Routing

#### `src/routes/AppRoutes.tsx`
- Added the main frontend route configuration.
- Wraps the app in `QueryClientProvider` and `BrowserRouter`.
- Includes a protected `/approvals` route that only allows `DEPARTMENT_LEADER` access.

### 9. Sidebar

#### `src/components/common/Sidebar.tsx`
- Added the approvals navigation item.
- Shows the item only for department leaders.
- Displays a pending count badge for approvals.

### 10. Project Card Enhancements

#### `src/components/dashboard/ComponentCard.tsx`
- Made project cards clickable.
- Added a pending approval indicator badge.
- Routes users to the project detail page when clicked.

## Frontend Pages and URLs

- `/` - Projects list
- `/new-project` - New project form
- `/projects/:projectId` - Project detail page
- `/approvals` - Approvals inbox for department leaders

## Backend Endpoints Used by the Frontend

### Project Endpoints

- `GET /api/projects`
- `GET /api/projects/{projectId}`
- `GET /api/projects/{projectId}/approvals`
- `POST /api/projects/{projectId}/request-approval`

### Approval Endpoints

- `GET /api/approvals/pending`
- `POST /api/approvals/{approvalId}/approve`
- `POST /api/approvals/{approvalId}/reject`

## Behavior Summary

- `PROJECT_LEADER` users can request approval from a project detail page.
- `DEPARTMENT_LEADER` users can review pending approvals and approve or reject them.
- The frontend persists authentication and sends the JWT automatically on API calls.
- Approval actions refresh relevant cached queries so the UI stays current.
- Toast notifications are shown for success and failure states.

## Validation

- The frontend build was verified successfully with `npm run build`.
- This confirms the new frontend files compile and the routing/API wiring is valid.

## Notes

- The approval history page currently uses the available approval data that is wired into the frontend hooks.
- If needed, this document can be expanded into a release note or a full user-facing frontend guide.