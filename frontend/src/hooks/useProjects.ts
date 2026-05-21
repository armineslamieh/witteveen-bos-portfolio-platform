/**
 * Project Hooks - TanStack Query hooks for project operations
 */

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  addProjectDocument,
  getAllProjects,
  getProjectDocuments,
  updateProjectCreationDetails,
} from '../api/projects';
import type {
  Project,
  ProjectCreationWorkspacePayload,
  ProjectDocument,
  ProjectDocumentPayload,
} from '../api/projects';

export const useProjects = () => {
  return useQuery<Project[]>({
    queryKey: ['projects'],
    queryFn: getAllProjects,
    staleTime: 30000, // 30 seconds
  });
};

export const useProjectDocuments = (projectId: number) => {
  return useQuery<ProjectDocument[]>({
    queryKey: ['project-documents', projectId],
    queryFn: () => getProjectDocuments(projectId),
    staleTime: 30000,
  });
};

export const useUpdateProjectCreationDetails = (projectId: number) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: ProjectCreationWorkspacePayload) =>
      updateProjectCreationDetails(projectId, payload),
    onSuccess: (project) => {
      queryClient.invalidateQueries({ queryKey: ['project', projectId] });
      queryClient.setQueryData(['project', projectId], project);
      queryClient.invalidateQueries({ queryKey: ['projects'] });
    },
  });
};

export const useAddProjectDocument = (projectId: number) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: ProjectDocumentPayload) => addProjectDocument(projectId, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['project-documents', projectId] });
    },
  });
};
