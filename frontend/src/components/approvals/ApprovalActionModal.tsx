/**
 * ApprovalActionModal Component
 * Modal for approving or rejecting a phase transition
 */

import React, { useState, useRef } from 'react';
import { X } from 'lucide-react';
import type { ApprovalRequest, RiskInput } from '../../types/approval';
import { InitialRiskForm } from './InitialRiskForm';
import { useApproveRequest, useRejectRequest } from '../../hooks/useApprovals';

interface ApprovalActionModalProps {
  approval: ApprovalRequest | null;
  isOpen: boolean;
  onClose: () => void;
  action: 'approve' | 'reject' | null;
}

export const ApprovalActionModal: React.FC<ApprovalActionModalProps> = ({
  approval,
  isOpen,
  onClose,
  action,
}) => {
  const [comment, setComment] = useState('');
  const [risks, setRisks] = useState<RiskInput[]>([]);
  const riskFormRef = useRef<{ validate: () => boolean } | null>(null);

  const approveMutation = useApproveRequest();
  const rejectMutation = useRejectRequest();
  const isLoading = approveMutation.isPending || rejectMutation.isPending;

  const isNewRequestToProposal =
    approval?.fromPhase === 'NEW_REQUEST' && approval?.toPhase === 'PROPOSAL';

  const isApproveCommentValid = comment.trim().length > 0 || !comment;
  const isRejectCommentValid = comment.trim().length > 0;

  const handleApprove = async () => {
    if (isNewRequestToProposal && riskFormRef.current) {
      if (!riskFormRef.current.validate?.()) {
        return;
      }
    }

    if (!approval) return;

    approveMutation.mutate(
      {
        approvalId: approval.id,
        payload: {
          comment: comment || undefined,
          initialRisks:
            isNewRequestToProposal && risks.length > 0 ? risks : undefined,
        },
      },
      {
        onSuccess: () => {
          resetForm();
          onClose();
        },
      }
    );
  };

  const handleReject = async () => {
    if (!approval) return;

    rejectMutation.mutate(
      {
        approvalId: approval.id,
        payload: { comment },
      },
      {
        onSuccess: () => {
          resetForm();
          onClose();
        },
      }
    );
  };

  const resetForm = () => {
    setComment('');
    setRisks([]);
  };

  if (!isOpen || !approval || !action) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
      <div className="bg-white rounded-lg shadow-lg max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div>
            <h2 className="text-xl font-bold text-gray-800">
              {action === 'approve' ? 'Approve Transition' : 'Reject Transition'}
            </h2>
            <p className="text-sm text-gray-600 mt-1">
              {approval.projectName} | {approval.fromPhase} to {approval.toPhase}
            </p>
          </div>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700"
          >
            <X size={24} />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-4">
          {/* Project info */}
          <div className="p-4 bg-gray-50 rounded-lg border border-gray-200">
            <p className="text-sm text-gray-600">
              <strong>Requested by:</strong> {approval.requestedByName}
            </p>
            <p className="text-sm text-gray-600 mt-1">
              <strong>Requested at:</strong>{' '}
              {new Date(approval.requestedAt).toLocaleString()}
            </p>
          </div>

          {/* Comment textarea */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              {action === 'reject' ? 'Rejection Comment' : 'Comment'}{' '}
              {action === 'reject' && <span className="text-red-500">*</span>}
            </label>
            <textarea
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder={
                action === 'reject'
                  ? 'Explain why you are rejecting this request...'
                  : 'Optional comment...'
              }
              rows={4}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400"
            />
          </div>

          {/* Initial risks form (only for NR to Proposal approve) */}
          {isNewRequestToProposal && action === 'approve' && (
            <InitialRiskForm
              ref={riskFormRef}
              risks={risks}
              onChange={setRisks}
            />
          )}

          {/* Error message */}
          {approveMutation.isError && (
            <div className="p-3 bg-red-50 border border-red-200 rounded text-sm text-red-700">
              {approveMutation.error?.message || 'An error occurred'}
            </div>
          )}
          {rejectMutation.isError && (
            <div className="p-3 bg-red-50 border border-red-200 rounded text-sm text-red-700">
              {rejectMutation.error?.message || 'An error occurred'}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 p-6 border-t border-gray-200">
          <button
            onClick={onClose}
            disabled={isLoading}
            className="px-4 py-2 text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg font-medium disabled:opacity-50"
          >
            Cancel
          </button>
          {action === 'approve' ? (
            <button
              onClick={handleApprove}
              disabled={isLoading || !isApproveCommentValid}
              className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg font-medium disabled:opacity-50 flex items-center gap-2"
            >
              {isLoading ? 'Loading' : 'Confirm'} Approve
            </button>
          ) : (
            <button
              onClick={handleReject}
              disabled={isLoading || !isRejectCommentValid}
              className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg font-medium disabled:opacity-50 flex items-center gap-2"
            >
              {isLoading ? 'Loading' : 'Confirm'} Reject
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
