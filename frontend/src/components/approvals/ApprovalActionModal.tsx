/**
 * ApprovalActionModal Component
 * Modal for approving or rejecting a phase transition
 */

import React, { useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';
import type { ApprovalRequest, RiskInput } from '../../types/approval';
import { InitialRiskForm } from './InitialRiskForm';
import { useApproveRequest, useRejectRequest } from '../../hooks/useApprovals';

interface ApprovalActionModalProps {
  approval: ApprovalRequest | null;
  isOpen: boolean;
  onClose: () => void;
}

export const ApprovalActionModal: React.FC<ApprovalActionModalProps> = ({
  approval,
  isOpen,
  onClose,
}) => {
  const [comment, setComment] = useState('');
  const [risks, setRisks] = useState<RiskInput[]>([]);
  const [action, setAction] = useState<'approve' | 'reject' | null>(null);
  const riskFormRef = useRef<{ validate: () => boolean } | null>(null);

  const approveMutation = useApproveRequest();
  const rejectMutation = useRejectRequest();
  const isLoading = approveMutation.isPending || rejectMutation.isPending;

  const isProjectCreationApproval =
    approval?.fromPhase === 'NEW_REQUEST' && approval?.toPhase === 'PROPOSAL';

  const isApproveCommentValid = comment.trim().length > 0 || !comment;
  const isRejectCommentValid = comment.trim().length > 0;

  const resetForm = () => {
    setComment('');
    setRisks([]);
    setAction(null);
  };

  const handleClose = () => {
    resetForm();
    onClose();
  };

  const handleSelectAction = (nextAction: 'approve' | 'reject') => {
    setComment('');
    setRisks([]);
    setAction(nextAction);
  };

  useEffect(() => {
    if (isOpen) {
      resetForm();
    }
  }, [approval, isOpen]);

  const handleApprove = async () => {
    if (isProjectCreationApproval && riskFormRef.current) {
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
            isProjectCreationApproval && risks.length > 0 ? risks : undefined,
        },
      },
      {
        onSuccess: () => {
          handleClose();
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
          handleClose();
        },
      }
    );
  };

  if (!isOpen || !approval) return null;

  const showActionDetails = action !== null;
  const actionLabel = action === 'approve' ? 'Create Project' : 'Reject Request';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-white/10 backdrop-blur-sm">
      <div className="mx-4 max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-[#e5e4e7] bg-white shadow-[0_10px_15px_-3px_rgba(0,0,0,0.10),0_4px_6px_-2px_rgba(0,0,0,0.05)]">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#e5e4e7] px-6 py-5">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[1.54px] text-[#3B4A57]">
              Approval Review
            </p>
            <h2 className="mt-1 text-2xl font-semibold text-[#1f2933]">
              {showActionDetails ? actionLabel : 'Review Transition'}
            </h2>
            <p className="mt-1 text-sm text-[#3B4A57]">
              {approval.projectName} | {isProjectCreationApproval ? 'Project creation request' : `${approval.fromPhase} to ${approval.toPhase}`}
            </p>
          </div>
          <button
            onClick={handleClose}
            className="text-[#8390a3] hover:text-[#1f2933]"
          >
            <X size={24} />
          </button>
        </div>

        {/* Body */}
        <div className="space-y-4 p-6">
          {/* Project info */}
          <div className="rounded-xl border-2 border-[#e5e4e7] bg-[#f4f3ec] p-4">
            <p className="text-sm text-[#3B4A57]">
              <strong className="text-[#334155]">Requested by:</strong> {approval.requestedByName}
            </p>
            <p className="mt-1 text-sm text-[#3B4A57]">
              <strong className="text-[#334155]">Requested at:</strong>{' '}
              {new Date(approval.requestedAt).toLocaleString()}
            </p>
          </div>

          {!showActionDetails && (
            <div className="rounded-xl border-2 border-[#d7e3ec] bg-[#eef4f8] p-4 text-sm text-[#1D6A8B]">
              Choose an action below. Approve and reject controls live inside this modal.
            </div>
          )}

          {showActionDetails && (
            <>
              {/* Comment textarea */}
              <div>
                <label className="mb-2 block text-[11px] font-bold uppercase tracking-[1.54px] text-[#3B4A57]">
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
                  className="w-full rounded-xl border-2 border-[#e5e4e7] px-4 py-3 text-sm text-[#1f2933] focus:outline-none focus:ring-2 focus:ring-[#1D6A8B]"
                />
              </div>

              {/* Initial risks form (only for project creation approvals) */}
              {isProjectCreationApproval && action === 'approve' && (
                <InitialRiskForm
                  ref={riskFormRef}
                  risks={risks}
                  onChange={setRisks}
                />
              )}

              {/* Error message */}
              {approveMutation.isError && (
                <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                  {approveMutation.error?.message || 'An error occurred'}
                </div>
              )}
              {rejectMutation.isError && (
                <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                  {rejectMutation.error?.message || 'An error occurred'}
                </div>
              )}
            </>
          )}
        </div>

        {/* Footer */}
        {!showActionDetails ? (
          <div className="flex items-center justify-end gap-3 border-t border-[#e5e4e7] p-6">
            <button
              onClick={handleClose}
              className="rounded-xl bg-[#e8eef5] px-4 py-2 font-semibold text-[#334155] hover:bg-[#dde6ef]"
            >
              Cancel
            </button>
            <button
              onClick={() => handleSelectAction('approve')}
              className="rounded-xl bg-[#1D6A8B] px-4 py-2 font-semibold text-white hover:opacity-95"
            >
              Approve
            </button>
            <button
              onClick={() => handleSelectAction('reject')}
              className="rounded-xl bg-[#c62828] px-4 py-2 font-semibold text-white hover:opacity-95"
            >
              Reject
            </button>
          </div>
        ) : (
          <div className="flex items-center justify-between gap-3 border-t border-[#e5e4e7] p-6">
            <button
              onClick={() => setAction(null)}
              disabled={isLoading}
              className="rounded-xl bg-[#e8eef5] px-4 py-2 font-semibold text-[#334155] hover:bg-[#dde6ef] disabled:opacity-50"
            >
              Back
            </button>
            <div className="flex items-center gap-3">
              <button
                onClick={handleClose}
                disabled={isLoading}
                className="rounded-xl bg-[#e8eef5] px-4 py-2 font-semibold text-[#334155] hover:bg-[#dde6ef] disabled:opacity-50"
              >
                Cancel
              </button>
              {action === 'approve' ? (
                <button
                  onClick={handleApprove}
                  disabled={isLoading || !isApproveCommentValid}
                  className="flex items-center gap-2 rounded-xl bg-[#1D6A8B] px-4 py-2 font-semibold text-white hover:opacity-95 disabled:opacity-50"
                >
                  {isLoading ? 'Loading' : 'Confirm Approve'}
                </button>
              ) : (
                <button
                  onClick={handleReject}
                  disabled={isLoading || !isRejectCommentValid}
                  className="flex items-center gap-2 rounded-xl bg-[#c62828] px-4 py-2 font-semibold text-white hover:opacity-95 disabled:opacity-50"
                >
                  {isLoading ? 'Loading' : 'Confirm Reject'}
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
