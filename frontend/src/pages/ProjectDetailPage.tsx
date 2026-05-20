/**
 * ProjectDetailPage
 * Displays detailed view of a single project with approval workflow integration
 */

import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useProject } from '../hooks/useProjects';
import { useApprovalHistory, useRequestApproval } from '../hooks/useApprovals';
import { ApprovalStatusBanner } from '../components/approvals/ApprovalStatusBanner';
import { ApprovalHistoryList } from '../components/approvals/ApprovalHistoryList';
import ProjectPhaseWorkspace from '../components/projects/ProjectPhaseWorkspace';
import NewProjectWorkspace from '../components/projects/NewProjectWorkspace';
import { useAuthStore } from '../store/authStore';

const ProjectDetailPage: React.FC = () => {
  const { projectId } = useParams<{ projectId: string }>();
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const id = projectId ? parseInt(projectId, 10) : 0;

  const { data: project, isLoading, error } = useProject(id);
  const canViewApprovalHistory =
    user?.role === 'PROJECT_LEADER' ||
    user?.role === 'PROJECT_MANAGER' ||
    user?.role === 'DEPARTMENT_LEADER';

  const { data: approvalHistory = [] } = useApprovalHistory(id, canViewApprovalHistory);
  const requestApprovalMutation = useRequestApproval();
  const [isRequesting, setIsRequesting] = useState(false);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 p-8">
        <div className="max-w-4xl mx-auto">
          <div className="bg-white rounded-lg shadow p-8 animate-pulse">
            <div className="h-8 bg-gray-200 rounded w-1/4 mb-4" />
            <div className="h-4 bg-gray-200 rounded w-1/2" />
          </div>
        </div>
      </div>
    );
  }

  if (error || !project) {
    return (
      <div className="min-h-screen bg-gray-50 p-8">
        <div className="max-w-4xl mx-auto">
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-red-700">
            Failed to load project details. Please try again.
          </div>
          <button
            onClick={() => navigate('/')}
            className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            Back to Projects
          </button>
        </div>
      </div>
    );
  }

  const isProjectLeader = user?.role === 'PROJECT_LEADER' || user?.role === 'PROJECT_MANAGER';
  const latestApproval = approvalHistory[0] || null;
  const phaseBadgeClass = {
    NEW_REQUEST: 'bg-blue-100 text-blue-800',
    PROPOSAL: 'bg-purple-100 text-purple-800',
    EXECUTION: 'bg-orange-100 text-orange-800',
    EVALUATION: 'bg-yellow-100 text-yellow-800',
    DONE: 'bg-green-100 text-green-800',
  }[project.phase];

  const statusBadgeClass = {
    ON_TRACK: 'bg-green-100 text-green-800',
    MONITOR: 'bg-yellow-100 text-yellow-800',
    AT_RISK: 'bg-orange-100 text-orange-800',
    DELAYED: 'bg-red-100 text-red-800',
  }[project.status];

  const handleRequestApproval = () => {
    if (!isRequesting && isProjectLeader) {
      setIsRequesting(true);
      // Request the next phase from the current project state.
      const phaseSequence = ['NEW_REQUEST', 'PROPOSAL', 'EXECUTION', 'EVALUATION', 'DONE'];
      const currentPhaseIndex = phaseSequence.indexOf(project.phase);
      const nextPhase = phaseSequence[currentPhaseIndex + 1];

      if (nextPhase) {
        requestApprovalMutation.mutate(
          { projectId: project.id, payload: { toPhase: nextPhase as any } },
          {
            onSuccess: () => {
              setIsRequesting(false);
            },
            onError: () => {
              setIsRequesting(false);
            },
          }
        );
      }
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <button
            onClick={() => navigate('/')}
            className="text-blue-600 hover:text-blue-700 mb-4 text-sm font-medium"
          >
            Back to Projects
          </button>
          <div className="bg-white rounded-lg shadow p-6 mb-6">
            <div className="flex items-start justify-between mb-4">
              <div>
                <p className="text-sm text-gray-500 font-bold tracking-widest uppercase">
                  #{project.code}
                </p>
                <h1 className="text-3xl font-bold text-gray-800 mt-2">{project.name}</h1>
              </div>
              <div className="flex gap-2">
                <span className={`px-4 py-2 rounded-full text-sm font-semibold ${phaseBadgeClass}`}>
                  {project.phase.replace(/_/g, ' ')}
                </span>
                <span
                  className={`px-4 py-2 rounded-full text-sm font-semibold ${
                    project.complexity
                      ? 'bg-orange-100 text-orange-800'
                      : 'bg-green-100 text-green-800'
                  }`}
                >
                  {project.complexity ? 'Complex' : 'Non-Complex'}
                </span>
                <span className={`px-4 py-2 rounded-full text-sm font-semibold ${statusBadgeClass}`}>
                  {project.status.replace(/_/g, ' ')}
                </span>
              </div>
            </div>

            {project.description && (
              <p className="text-gray-600 mt-4">{project.description}</p>
            )}

            {/* Project Details Grid */}
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mt-6 pt-6 border-t border-gray-200">
              <div>
                <p className="text-xs font-semibold text-gray-500 uppercase">Client</p>
                <p className="text-gray-800 font-medium mt-1">{project.client}</p>
              </div>
              <div>
                <p className="text-xs font-semibold text-gray-500 uppercase">Country</p>
                <p className="text-gray-800 font-medium mt-1">{project.country}</p>
              </div>
              <div>
                <p className="text-xs font-semibold text-gray-500 uppercase">Project Lead</p>
                <p className="text-gray-800 font-medium mt-1">{project.lead}</p>
              </div>
              <div>
                <p className="text-xs font-semibold text-gray-500 uppercase">Team Members</p>
                <p className="text-gray-800 font-medium mt-1">{project.members.length}</p>
              </div>
            </div>
          </div>
        </div>

        {(project.phase === 'PROPOSAL' || project.phase === 'EXECUTION') && (
          <div className="mb-6">
            <ProjectPhaseWorkspace
              projectId={project.id}
              phase={project.phase}
              projectStatus={project.status}
              members={project.members}
            />
          </div>
        )}

        {project.phase === 'NEW_REQUEST' && (
          <div className="mb-6">
            <NewProjectWorkspace
              project={project}
              isProjectLeader={isProjectLeader}
              onRequestProposal={handleRequestApproval}
            />
          </div>
        )}

        {/* Approval Status Banner */}
        {isProjectLeader && (
          <div className="mb-6">
            <ApprovalStatusBanner
              latestApproval={latestApproval}
              onRequestApproval={handleRequestApproval}
            />
          </div>
        )}

        {/* Approval History */}
        {approvalHistory.length > 0 && (
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-xl font-bold text-gray-800 mb-4">Approval History</h2>
            <ApprovalHistoryList approvals={approvalHistory} />
          </div>
        )}
      </div>
    </div>
  );
};

export default ProjectDetailPage;
