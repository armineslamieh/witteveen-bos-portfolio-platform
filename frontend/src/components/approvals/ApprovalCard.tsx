/**
 * ApprovalCard Component
 * Card displaying a single pending approval request
 */

import React from 'react';
import type { ApprovalRequest } from '../../types/approval';

interface ApprovalCardProps {
  approval: ApprovalRequest;
  onClick: () => void;
}

export const ApprovalCard: React.FC<ApprovalCardProps> = ({
  approval,
  onClick,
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
    <button
      type="button"
      onClick={onClick}
      className="w-full text-left rounded-2xl border border-[#e5e4e7] bg-white p-5 shadow-[0_10px_15px_-3px_rgba(0,0,0,0.10),0_4px_6px_-2px_rgba(0,0,0,0.05)] transition-all hover:shadow-lg hover:-translate-y-0.5 focus:outline-none focus:ring-2 focus:ring-[#1D6A8B]"
    >
      {/* Header */}
      <div className="flex items-start justify-between mb-3">
        <div className="flex-1">
          <p className="text-xs font-bold tracking-[0.3em] text-[#8390a3] uppercase">
            Approval Request
          </p>
          <h3 className="mt-1 text-lg font-bold leading-tight text-[#08060d]">
            {approval.projectName}
          </h3>
          <p className="text-sm text-[#3B4A57] mt-1 font-medium">
            Project Code: {approval.projectId}
          </p>
        </div>
      </div>

      {/* Phase / creation request */}
      <div className="flex items-center gap-3 mb-4 flex-wrap">
        {approval.fromPhase === 'NEW_REQUEST' && approval.toPhase === 'PROPOSAL' ? (
          <>
            <span className="rounded-full px-3 py-1 text-xs font-bold bg-blue-100 text-blue-800">
              Project creation
            </span>
            <span className="text-[#8390a3] text-sm font-semibold">to</span>
            <span className="rounded-full px-3 py-1 text-xs font-bold bg-purple-100 text-purple-800">
              Proposal
            </span>
          </>
        ) : (
          <>
            <span
              className={`rounded-full px-3 py-1 text-xs font-bold ${getPhaseColor(
                approval.fromPhase
              )}`}
            >
              {approval.fromPhase.replace('_', ' ')}
            </span>
            <span className="text-[#8390a3] text-sm font-semibold">to</span>
            <span
              className={`rounded-full px-3 py-1 text-xs font-bold ${getPhaseColor(
                approval.toPhase
              )}`}
            >
              {approval.toPhase.replace('_', ' ')}
            </span>
          </>
        )}
      </div>

      {/* Request info */}
      <div className="space-y-2 text-sm text-[#3B4A57] mb-4">
        <p>
          <span className="font-bold text-[#334155]">Requested by:</span>{' '}
          {approval.requestedByName}
        </p>
        <p>
          <span className="font-bold text-[#334155]">Requested at:</span>{' '}
          {new Date(approval.requestedAt).toLocaleString()}
        </p>
      </div>

      <p className="text-xs font-semibold uppercase tracking-[0.24em] text-[#8390a3]">
        Click to review and act
      </p>

    </button>
  );
};
