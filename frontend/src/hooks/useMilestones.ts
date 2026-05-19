import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  createMilestoneTask,
  createProjectMilestone,
  getMilestoneTasks,
  getProjectMilestones,
  updateMilestoneTask,
  updateProjectMilestone,
  type MilestoneRequest,
  type MilestoneTaskRequest,
} from '../api/milestones';

export const useProjectMilestones = (projectId: number) => {
  return useQuery({
    queryKey: ['projects', projectId, 'milestones'],
    queryFn: () => getProjectMilestones(projectId),
    enabled: projectId > 0,
    staleTime: 30_000,
  });
};

export const useMilestoneTasks = (projectId: number, milestoneId: number, enabled = true) => {
  return useQuery({
    queryKey: ['projects', projectId, 'milestones', milestoneId, 'tasks'],
    queryFn: () => getMilestoneTasks(projectId, milestoneId),
    enabled: enabled && projectId > 0 && milestoneId > 0,
    staleTime: 30_000,
  });
};

export const useCreateMilestone = (projectId: number) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: MilestoneRequest) => createProjectMilestone(projectId, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projects', projectId, 'milestones'] });
    },
  });
};

export const useUpdateMilestone = (projectId: number, milestoneId: number) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: MilestoneRequest) => updateProjectMilestone(projectId, milestoneId, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projects', projectId, 'milestones'] });
    },
  });
};

export const useCreateMilestoneTask = (projectId: number, milestoneId: number) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: MilestoneTaskRequest) => createMilestoneTask(projectId, milestoneId, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projects', projectId, 'milestones'] });
      queryClient.invalidateQueries({ queryKey: ['projects', projectId, 'milestones', milestoneId, 'tasks'] });
    },
  });
};

export const useUpdateMilestoneTask = (projectId: number, milestoneId: number, taskId: number) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: MilestoneTaskRequest) => updateMilestoneTask(projectId, milestoneId, taskId, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projects', projectId, 'milestones'] });
      queryClient.invalidateQueries({ queryKey: ['projects', projectId, 'milestones', milestoneId, 'tasks'] });
    },
  });
};
