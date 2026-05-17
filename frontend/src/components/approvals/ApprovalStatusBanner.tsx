/**
 * ApprovalStatusBanner Component
 * Banner shown on project detail page to indicate approval status
 */

import React from 'react';
import { AlertCircle, Clock, CheckCircle } from 'lucide-react';
import type { ApprovalRequest } from '../../types/approval';

interface ApprovalStatusBannerProps {
  latestApproval: ApprovalRequest | null | undefined;
  onRequestApproval?: () => void;
}

export const ApprovalStatusBanner: React.FC<ApprovalStatusBannerProps> = ({
  latestApproval,
  onRequestApproval,
}) => {
  if (!latestApproval) {
    return (
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <p className="text-sm text-blue-800">
          No pending approval. Ready to advance phase?
        </p>
        {onRequestApproval && (
          <button
            onClick={onRequestApproval}
            className="mt-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded font-medium text-sm"
          >
            Request Phase Approval
          </button>
        )}
      </div>
    );
  }

  if (latestApproval.status === 'PENDING') {
    return (
      <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 flex items-start gap-3">
        <Clock size={20} className="text-yellow-600 flex-shrink-0 mt-0.5" />
        <div>
          <p className="font-semibold text-yellow-800">
            Awaiting Department Leader Approval
          </p>
          <p className="text-sm text-yellow-700 mt-1">
            {latestApproval.fromPhase.replace('_', ' ')} to{' '}
            {latestApproval.toPhase.replace('_', ' ')}
          </p>
          <p className="text-xs text-yellow-600 mt-1">
            Requested by {latestApproval.requestedByName} on{' '}
            {new Date(latestApproval.requestedAt).toLocaleString()}
          </p>
        </div>
      </div>
    );
  }

  if (latestApproval.status === 'REJECTED') {
    return (
      <div className="bg-red-50 border border-red-200 rounded-lg p-4 flex items-start gap-3">
        <AlertCircle size={20} className="text-red-600 flex-shrink-0 mt-0.5" />
        <div>
          <p className="font-semibold text-red-800">Request Rejected</p>
          <p className="text-sm text-red-700 mt-1">
            {latestApproval.comment || 'No reason provided'}
          </p>
          <p className="text-xs text-red-600 mt-1">
            Rejected by {latestApproval.reviewedByName} on{' '}
            {latestApproval.reviewedAt &&
              new Date(latestApproval.reviewedAt).toLocaleString()}
          </p>
          {onRequestApproval && (
            <button
              onClick={onRequestApproval}
              className="mt-2 px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded font-medium text-sm"
            >
              Request Again
            </button>
          )}
        </div>
      </div>
    );
  }

  if (latestApproval.status === 'APPROVED') {
    return (
      <div className="bg-green-50 border border-green-200 rounded-lg p-4 flex items-start gap-3">
        <CheckCircle size={20} className="text-green-600 flex-shrink-0 mt-0.5" />
        <div>
          <p className="font-semibold text-green-800">Approval Granted</p>
          <p className="text-sm text-green-700 mt-1">
            Project moved to {latestApproval.toPhase.replace('_', ' ')}
          </p>
          <p className="text-xs text-green-600 mt-1">
            Approved by {latestApproval.reviewedByName} on{' '}
            {latestApproval.reviewedAt &&
              new Date(latestApproval.reviewedAt).toLocaleString()}
          </p>
        </div>
      </div>
    );
  }

  return null;
};
