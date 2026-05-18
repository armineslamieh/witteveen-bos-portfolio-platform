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

  const handleCardClick = (approval: ApprovalRequest) => {
    setSelectedApproval(approval);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setSelectedApproval(null);
  };

  return (
    <div className="min-h-screen bg-[#f4f3ec] p-8">
      <div className="mx-auto max-w-5xl">
        {/* Header */}
        <div className="mb-8">
          <p className="text-[11px] font-bold uppercase tracking-[1.54px] text-[#3B4A57]">
            Approvals
          </p>
          <h1 className="mt-2 text-3xl font-semibold text-[#1f2933]">
            Review and manage phase transition requests
          </h1>
          <p className="mt-2 text-[#3B4A57]">
            Click a card to open the review panel, then approve or reject from inside the modal.
          </p>
        </div>

        {/* Tabs */}
        <div className="mb-8 flex gap-4 border-b border-[#d7d7d7]">
          <button
            onClick={() => setActiveTab('pending')}
            className={`px-4 py-3 font-semibold border-b-2 transition-colors ${
              activeTab === 'pending'
                ? 'border-[#1D6A8B] text-[#1D6A8B]'
                : 'border-transparent text-[#3B4A57] hover:text-[#1f2933]'
            }`}
          >
            Pending ({pendingApprovals.length})
          </button>
          <button
            onClick={() => setActiveTab('history')}
            className={`px-4 py-3 font-semibold border-b-2 transition-colors ${
              activeTab === 'history'
                ? 'border-[#1D6A8B] text-[#1D6A8B]'
                : 'border-transparent text-[#3B4A57] hover:text-[#1f2933]'
            }`}
          >
            History
          </button>
        </div>

        {/* Error state */}
        {pendingError && (
          <div className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4 text-red-700">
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
                    className="h-40 animate-pulse rounded-2xl bg-gray-200"
                  />
                ))}
              </div>
            ) : pendingApprovals.filter((a) => a.status === 'PENDING').length ===
              0 ? (
              <div className="py-12 text-center">
                <p className="text-lg text-[#3B4A57]">
                  No pending approvals
                </p>
                <p className="mt-2 text-sm text-[#8390a3]">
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
                      onClick={() => handleCardClick(approval)}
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
                    className="h-16 animate-pulse rounded-2xl bg-gray-200"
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
      />
    </div>
  );
};

export default ApprovalsPage;
