/**
 * ApprovalCard Component
 * Card displaying a single pending approval request
 */

import React from 'react';
import type { ApprovalRequest } from '../../types/approval';

interface ApprovalCardProps {
  approval: ApprovalRequest;
  onApprove: () => void;
  onReject: () => void;
}

export const ApprovalCard: React.FC<ApprovalCardProps> = ({
  approval,
  onApprove,
  onReject,
}) => {
  const getPhaseColor = (phase: string) => {
    switch (phase) {
      case 'NEW_REQUEST':
        return 'bg-blue-100 text-blue-800';
      case 'PROPOSAL':
        return 'bg-purple-100 text-purple-800';
      case 'EXECUTION':
        return 'bg-orange-100 text-orange-800';
      case 'EVALUATION':
        return 'bg-yellow-100 text-yellow-800';
      case 'DONE':
        return 'bg-green-100 text-green-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="border border-gray-200 rounded-lg p-4 bg-white hover:shadow-md transition-shadow">
      {/* Header */}
      <div className="flex items-start justify-between mb-3">
        <div className="flex-1">
          <h3 className="font-semibold text-gray-800 text-lg">
            {approval.projectName}
          </h3>
          <p className="text-xs text-gray-500 mt-1">
            Project Code: {approval.projectId}
          </p>
        </div>
      </div>

      {/* Phase transition */}
      <div className="flex items-center gap-3 mb-4">
        <span
          className={`px-3 py-1 rounded-full text-xs font-semibold ${getPhaseColor(
            approval.fromPhase
          )}`}
        >
          {approval.fromPhase.replace('_', ' ')}
        </span>
        <span className="text-gray-400">→</span>
        <span
          className={`px-3 py-1 rounded-full text-xs font-semibold ${getPhaseColor(
            approval.toPhase
          )}`}
        >
          {approval.toPhase.replace('_', ' ')}
        </span>
      </div>

      {/* Request info */}
      <div className="space-y-1 text-sm text-gray-600 mb-4">
        <p>
          <strong>Requested by:</strong> {approval.requestedByName}
        </p>
        <p>
          <strong>Requested at:</strong>{' '}
          {new Date(approval.requestedAt).toLocaleString()}
        </p>
      </div>

      {/* Action buttons */}
      <div className="flex gap-3">
        <button
          onClick={onApprove}
          className="flex-1 px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded font-medium text-sm transition-colors"
        >
          ✓ Approve
        </button>
        <button
          onClick={onReject}
          className="flex-1 px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded font-medium text-sm transition-colors"
        >
          ✗ Reject
        </button>
      </div>
    </div>
  );
};
