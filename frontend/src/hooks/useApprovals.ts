/**
 * TanStack Query Hooks for Approval Workflow
 */

import {
  useQuery,
  useMutation,
  useQueryClient,
} from '@tanstack/react-query';
import {
  getPendingApprovals,
  approveRequest,
  rejectRequest,
  getProjectApprovalHistory,
  requestPhaseApproval,
} from '../api/approvals';
import type {
  ApprovalRequest,
  ApprovePayload,
  RejectPayload,
  RequestApprovalPayload,
} from '../types/approval';
import { toast } from 'sonner';
import { useAuthStore } from '../store/authStore';

/**
 * Fetch all pending approval requests
 * Refetches every 30 seconds for real-time updates
 */
export const usePendingApprovals = (enabled = true) => {
  const canViewQueue = useAuthStore((state) => state.user?.role === 'DEPARTMENT_LEADER' && state.isAuthenticated());

  return useQuery({
    queryKey: ['approvals', 'pending'],
    queryFn: getPendingApprovals,
    refetchInterval: 30 * 1000, // 30s
    staleTime: 10 * 1000, // 10s
    enabled: enabled && canViewQueue,
  });
};

/**
 * Fetch approval history for a specific project
 */
export const useApprovalHistory = (projectId: number, enabled = true) => {
  return useQuery({
    queryKey: ['approvals', 'history', projectId],
    queryFn: () => getProjectApprovalHistory(projectId),
    staleTime: 60 * 1000, // 1 minute
    enabled,
  });
};

/**
 * Approve a phase transition
 * On success: invalidates pending approvals and project queries
 */
export const useApproveRequest = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      approvalId,
      payload,
    }: {
      approvalId: number;
      payload: ApprovePayload;
    }): Promise<ApprovalRequest> => {
      return approveRequest(approvalId, payload);
    },
    onSuccess: (data) => {
      // Invalidate pending approvals
      queryClient.invalidateQueries({
        queryKey: ['approvals', 'pending'],
      });

      // Invalidate project history
      queryClient.invalidateQueries({
        queryKey: ['approvals', 'history', data.projectId],
      });

      // Invalidate project detail to refresh phase
      queryClient.invalidateQueries({
        queryKey: ['projects', data.projectId],
      });

      toast.success(`Approved - project moved to ${data.toPhase}`);
    },
    onError: (error: any) => {
      const message = error.response?.data?.message || 'Failed to approve request';
      toast.error(message);
    },
  });
};

/**
 * Reject a phase transition
 * On success: invalidates pending approvals and project queries
 */
export const useRejectRequest = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      approvalId,
      payload,
    }: {
      approvalId: number;
      payload: RejectPayload;
    }): Promise<ApprovalRequest> => {
      return rejectRequest(approvalId, payload);
    },
    onSuccess: (data) => {
      // Invalidate pending approvals
      queryClient.invalidateQueries({
        queryKey: ['approvals', 'pending'],
      });

      // Invalidate project history
      queryClient.invalidateQueries({
        queryKey: ['approvals', 'history', data.projectId],
      });

      toast.success('Request rejected');
    },
    onError: (error: any) => {
      const message = error.response?.data?.message || 'Failed to reject request';
      toast.error(message);
    },
  });
};

/**
 * Request a phase approval (from project detail page)
 * On success: invalidates project and creates an approval
 */
export const useRequestApproval = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      projectId,
      payload,
    }: {
      projectId: number;
      payload: RequestApprovalPayload;
    }): Promise<ApprovalRequest> => {
      return requestPhaseApproval(projectId, payload);
    },
    onSuccess: (data) => {
      // Invalidate project
      queryClient.invalidateQueries({
        queryKey: ['projects', data.projectId],
      });

      toast.success('Approval request sent to Department Leader');
    },
    onError: (error: any) => {
      const message = error.response?.data?.message || 'Failed to request approval';
      toast.error(message);
    },
  });
};
