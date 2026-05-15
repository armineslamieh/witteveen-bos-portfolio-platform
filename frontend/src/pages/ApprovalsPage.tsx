/**
 * ApprovalsPage
 * Main page for DEPARTMENT_LEADER to review and act on phase approvals
 */

import React, { useState } from 'react';
import { usePendingApprovals } from '../hooks/useApprovals';
import type { ApprovalRequest } from '../types/approval';
import { ApprovalCard } from '../components/approvals/ApprovalCard';
import { ApprovalActionModal } from '../components/approvals/ApprovalActionModal';
import { ApprovalHistoryList } from '../components/approvals/ApprovalHistoryList';

const ApprovalsPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'pending' | 'history'>('pending');
  const [selectedApproval, setSelectedApproval] = useState<ApprovalRequest | null>(
    null
  );
  const [modalAction, setModalAction] = useState<'approve' | 'reject' | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const {
    data: pendingApprovals = [],
    isLoading: isPendingLoading,
    error: pendingError,
  } = usePendingApprovals();

  // For history, we'd need to fetch all approvals globally or per project
  // For now, filter pending approvals by status from all approvals
  const historyApprovals = pendingApprovals.filter(
    (a) => a.status === 'APPROVED' || a.status === 'REJECTED'
  );

  const handleApproveClick = (approval: ApprovalRequest) => {
    setSelectedApproval(approval);
    setModalAction('approve');
    setIsModalOpen(true);
  };

  const handleRejectClick = (approval: ApprovalRequest) => {
    setSelectedApproval(approval);
    setModalAction('reject');
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setSelectedApproval(null);
    setModalAction(null);
  };

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-800">Approvals</h1>
          <p className="text-gray-600 mt-2">
            Review and manage phase transition requests
          </p>
        </div>

        {/* Tabs */}
        <div className="flex gap-4 mb-8 border-b border-gray-200">
          <button
            onClick={() => setActiveTab('pending')}
            className={`px-4 py-3 font-medium border-b-2 transition-colors ${
              activeTab === 'pending'
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-gray-600 hover:text-gray-800'
            }`}
          >
            Pending ({pendingApprovals.length})
          </button>
          <button
            onClick={() => setActiveTab('history')}
            className={`px-4 py-3 font-medium border-b-2 transition-colors ${
              activeTab === 'history'
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-gray-600 hover:text-gray-800'
            }`}
          >
            History
          </button>
        </div>

        {/* Error state */}
        {pendingError && (
          <div className="p-4 bg-red-50 border border-red-200 rounded-lg text-red-700 mb-6">
            Failed to load approvals. Please try again.
          </div>
        )}

        {/* Pending Tab */}
        {activeTab === 'pending' && (
          <div>
            {isPendingLoading ? (
              <div className="space-y-4">
                {[1, 2, 3].map((i) => (
                  <div
                    key={i}
                    className="bg-gray-200 h-40 rounded-lg animate-pulse"
                  />
                ))}
              </div>
            ) : pendingApprovals.filter((a) => a.status === 'PENDING').length ===
              0 ? (
              <div className="text-center py-12">
                <p className="text-gray-500 text-lg">
                  ✓ No pending approvals
                </p>
                <p className="text-gray-400 text-sm mt-2">
                  All phase transition requests have been reviewed.
                </p>
              </div>
            ) : (
              <div className="grid gap-4">
                {pendingApprovals
                  .filter((a) => a.status === 'PENDING')
                  .map((approval) => (
                    <ApprovalCard
                      key={approval.id}
                      approval={approval}
                      onApprove={() => handleApproveClick(approval)}
                      onReject={() => handleRejectClick(approval)}
                    />
                  ))}
              </div>
            )}
          </div>
        )}

        {/* History Tab */}
        {activeTab === 'history' && (
          <div>
            {isPendingLoading ? (
              <div className="space-y-2">
                {[1, 2, 3].map((i) => (
                  <div
                    key={i}
                    className="bg-gray-200 h-16 rounded-lg animate-pulse"
                  />
                ))}
              </div>
            ) : (
              <ApprovalHistoryList approvals={historyApprovals} />
            )}
          </div>
        )}
      </div>

      {/* Approval Action Modal */}
      <ApprovalActionModal
        approval={selectedApproval}
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        action={modalAction}
      />
    </div>
  );
};

export default ApprovalsPage;
