/**
 * Approval API Functions
 * Calls to backend /api/approvals and /api/projects endpoints
 */

import { client } from './client';
import type {
  ApprovalRequest,
  ApprovePayload,
  RejectPayload,
  RequestApprovalPayload,
} from '../types/approval';

/**
 * GET /api/approvals/pending
 * Fetch all pending approval requests (for DEPARTMENT_LEADER)
 */
export const getPendingApprovals = async (): Promise<ApprovalRequest[]> => {
  const response = await client.get('/api/approvals/pending');
  return response.data;
};

/**
 * POST /api/approvals/{id}/approve
 * Approve a phase transition
 */
export const approveRequest = async (
  approvalId: number,
  payload: ApprovePayload
): Promise<ApprovalRequest> => {
  const response = await client.post(`/api/approvals/${approvalId}/approve`, payload);
  return response.data;
};

/**
 * POST /api/approvals/{id}/reject
 * Reject a phase transition
 */
export const rejectRequest = async (
  approvalId: number,
  payload: RejectPayload
): Promise<ApprovalRequest> => {
  const response = await client.post(`/api/approvals/${approvalId}/reject`, payload);
  return response.data;
};

/**
 * GET /api/projects/{projectId}/approvals
 * Fetch approval history for a specific project
 */
export const getProjectApprovalHistory = async (
  projectId: number
): Promise<ApprovalRequest[]> => {
  const response = await client.get(`/api/projects/${projectId}/approvals`);
  return response.data;
};

/**
 * POST /api/projects/{projectId}/request-approval
 * Request a phase approval (called by PROJECT_LEADER from project detail)
 */
export const requestPhaseApproval = async (
  projectId: number,
  payload: RequestApprovalPayload
): Promise<ApprovalRequest> => {
  const response = await client.post(
    `/api/projects/${projectId}/request-approval`,
    payload
  );
  return response.data;
};
