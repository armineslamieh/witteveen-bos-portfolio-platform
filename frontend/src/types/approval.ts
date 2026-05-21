/**
 * Approval Workflow Types
 * Matches backend Phase Approval domain model
 */

export type ApprovalStatus = 'PENDING' | 'APPROVED' | 'REJECTED';
export type Phase = 'NEW_REQUEST' | 'PROPOSAL' | 'EXECUTION' | 'EVALUATION' | 'DONE';
export type Severity = 'HIGH' | 'MEDIUM' | 'LOW';
export type UserRole = 'PROJECT_LEADER' | 'PROJECT_MANAGER' | 'DIRECTOR' | 'TEAM_MEMBER' | 'DEPARTMENT_LEADER';

/**
 * Risk Input for initial risks during NEW_REQUEST to PROPOSAL approval
 */
export interface RiskInput {
  description: string;
  severity: Severity;
}

/**
 * Approval Request (returned from backend)
 */
export interface ApprovalRequest {
  id: number;
  projectId: number;
  projectName: string;
  fromPhase: Phase;
  toPhase: Phase;
  status: ApprovalStatus;
  requestedByName: string;
  reviewedByName?: string;
  comment?: string;
  requestedAt: string; // ISO date string
  reviewedAt?: string; // ISO date string
}

/**
 * Payload for approving a transition
 */
export interface ApprovePayload {
  comment?: string;
  initialRisks?: RiskInput[];
  complexityDescription?: string;
}

/**
 * Payload for rejecting a transition
 */
export interface RejectPayload {
  comment: string;
}

/**
 * Payload for requesting a phase approval
 */
export interface RequestApprovalPayload {
  toPhase: Phase;
}

/**
 * Auth User stored in store
 */
export interface AuthUser {
  id: number;
  username: string;
  fullName: string;
  email: string;
  role: UserRole;
  token: string;
}
