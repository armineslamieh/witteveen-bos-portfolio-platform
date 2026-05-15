/**
 * Project Hooks - TanStack Query hooks for project operations
 */

import { useQuery } from '@tanstack/react-query';
import { getProject, getAllProjects } from '../api/projects';
import type { Project } from '../api/projects';

export const useProject = (projectId: number) => {
  return useQuery<Project>({
    queryKey: ['project', projectId],
    queryFn: () => getProject(projectId),
    staleTime: 30000, // 30 seconds
  });
};

export const useProjects = () => {
  return useQuery<Project[]>({
    queryKey: ['projects'],
    queryFn: getAllProjects,
    staleTime: 30000, // 30 seconds
  });
};
