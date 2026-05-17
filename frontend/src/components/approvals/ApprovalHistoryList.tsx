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
          className="border border-gray-200 rounded-lg overflow-hidden"
        >
          {/* Header */}
          <button
            onClick={() =>
              setExpandedId(expandedId === approval.id ? null : approval.id)
            }
            className="w-full p-4 bg-gray-50 hover:bg-gray-100 flex items-center justify-between transition-colors"
          >
            <div className="flex items-center gap-3 flex-1 text-left">
              <div>
                <p className="font-semibold text-gray-800">
                  {approval.projectName}
                </p>
                <p className="text-sm text-gray-600">
                  {approval.fromPhase} to {approval.toPhase}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <span
                className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusColor(
                  approval.status
                )}`}
              >
                {approval.status}
              </span>
              {expandedId === approval.id ? (
                <ChevronUp size={20} className="text-gray-600" />
              ) : (
                <ChevronDown size={20} className="text-gray-600" />
              )}
            </div>
          </button>

          {/* Expanded details */}
          {expandedId === approval.id && (
            <div className="p-4 bg-white border-t border-gray-200 space-y-2 text-sm">
              <div>
                <strong className="text-gray-700">Requested by:</strong>
                <p className="text-gray-600">{approval.requestedByName}</p>
              </div>

              {approval.reviewedByName && (
                <div>
                  <strong className="text-gray-700">Reviewed by:</strong>
                  <p className="text-gray-600">{approval.reviewedByName}</p>
                </div>
              )}

              <div>
                <strong className="text-gray-700">Requested at:</strong>
                <p className="text-gray-600">
                  {new Date(approval.requestedAt).toLocaleString()}
                </p>
              </div>

              {approval.reviewedAt && (
                <div>
                  <strong className="text-gray-700">Reviewed at:</strong>
                  <p className="text-gray-600">
                    {new Date(approval.reviewedAt).toLocaleString()}
                  </p>
                </div>
              )}

              {approval.comment && (
                <div>
                  <strong className="text-gray-700">
                    {approval.status === 'REJECTED' ? 'Rejection' : 'Approval'}{' '}
                    Comment:
                  </strong>
                  <p className="text-gray-600 mt-1 p-2 bg-gray-50 rounded">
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
