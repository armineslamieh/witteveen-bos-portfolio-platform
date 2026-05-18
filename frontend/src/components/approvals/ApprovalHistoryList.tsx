/**
 * ApprovalHistoryList Component
 * Displays past APPROVED and REJECTED approval requests
 */

import React, { useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import type { ApprovalRequest } from '../../types/approval';

interface ApprovalHistoryListProps {
  approvals: ApprovalRequest[];
  isLoading?: boolean;
}

export const ApprovalHistoryList: React.FC<ApprovalHistoryListProps> = ({
  approvals,
  isLoading = false,
}) => {
  const [expandedId, setExpandedId] = useState<number | null>(null);

  if (isLoading) {
    return <p className="text-gray-600">Loading approval history...</p>;
  }

  if (approvals.length === 0) {
    return (
      <p className="text-gray-500 text-sm">
        No approval history available yet.
      </p>
    );
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'APPROVED':
        return 'bg-green-100 text-green-800';
      case 'REJECTED':
        return 'bg-red-100 text-red-800';
      case 'PENDING':
        return 'bg-yellow-100 text-yellow-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="space-y-2">
      {approvals.map((approval) => (
        <div
          key={approval.id}
          className="overflow-hidden rounded-2xl border border-[#e5e4e7] bg-white shadow-[0_10px_15px_-3px_rgba(0,0,0,0.10),0_4px_6px_-2px_rgba(0,0,0,0.05)]"
        >
          {/* Header */}
          <button
            onClick={() =>
              setExpandedId(expandedId === approval.id ? null : approval.id)
            }
            className="flex w-full items-center justify-between bg-[#f4f3ec] px-5 py-4 transition-colors hover:bg-[#ece8dc]"
          >
            <div className="flex items-center gap-3 flex-1 text-left">
              <div>
                <p className="text-lg font-bold leading-tight text-[#08060d]">
                  {approval.projectName}
                </p>
                <p className="text-sm font-medium text-[#3B4A57]">
                  {approval.fromPhase} to {approval.toPhase}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <span
                className={`rounded-full px-3 py-1 text-xs font-bold ${getStatusColor(
                  approval.status
                )}`}
              >
                {approval.status}
              </span>
              {expandedId === approval.id ? <ChevronUp size={20} className="text-[#3B4A57]" /> : <ChevronDown size={20} className="text-[#3B4A57]" />}
            </div>
          </button>

          {/* Expanded details */}
          {expandedId === approval.id && (
            <div className="space-y-3 border-t border-[#e5e4e7] bg-white p-5 text-sm text-[#3B4A57]">
              <div>
                <strong className="text-[#334155]">Requested by:</strong>
                <p className="text-[#3B4A57]">{approval.requestedByName}</p>
              </div>

              {approval.reviewedByName && (
                <div>
                  <strong className="text-[#334155]">Reviewed by:</strong>
                  <p className="text-[#3B4A57]">{approval.reviewedByName}</p>
                </div>
              )}

              <div>
                <strong className="text-[#334155]">Requested at:</strong>
                <p className="text-[#3B4A57]">
                  {new Date(approval.requestedAt).toLocaleString()}
                </p>
              </div>

              {approval.reviewedAt && (
                <div>
                  <strong className="text-[#334155]">Reviewed at:</strong>
                  <p className="text-[#3B4A57]">
                    {new Date(approval.reviewedAt).toLocaleString()}
                  </p>
                </div>
              )}

              {approval.comment && (
                <div>
                  <strong className="text-[#334155]">
                    {approval.status === 'REJECTED' ? 'Rejection' : 'Approval'}{' '}
                    Comment:
                  </strong>
                  <p className="mt-2 rounded-xl bg-[#f4f3ec] p-3 text-[#3B4A57]">
                    {approval.comment}
                  </p>
                </div>
              )}
            </div>
          )}
        </div>
      ))}
    </div>
  );
};
