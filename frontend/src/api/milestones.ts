import { client } from './client';

export type MilestoneTask = {
  id: number;
  title: string;
  description?: string | null;
  done: boolean;
  assigneeId?: number | null;
  assigneeName?: string | null;
  dueDate?: string | null;
};

export type Milestone = {
  id: number;
  projectId: number;
  title: string;
  description?: string | null;
  dueDate?: string | null;
  createdAt: string;
  tasks: MilestoneTask[];
};

export type MilestoneRequest = {
  title: string;
  description?: string;
  dueDate?: string | null;
};

export type MilestoneTaskRequest = {
  title: string;
  description?: string;
  assigneeId?: number | null;
  dueDate?: string | null;
  done?: boolean;
};

export const getProjectMilestones = async (projectId: number): Promise<Milestone[]> => {
  const response = await client.get(`/api/projects/${projectId}/milestones`);
  return response.data;
};

export const createProjectMilestone = async (
  projectId: number,
  payload: MilestoneRequest
): Promise<Milestone> => {
  const response = await client.post(`/api/projects/${projectId}/milestones`, payload);
  return response.data;
};

export const updateProjectMilestone = async (
  projectId: number,
  milestoneId: number,
  payload: MilestoneRequest
): Promise<Milestone> => {
  const response = await client.put(
    `/api/projects/${projectId}/milestones/${milestoneId}`,
    payload
  );
  return response.data;
};

export const getMilestoneTasks = async (
  projectId: number,
  milestoneId: number
): Promise<MilestoneTask[]> => {
  const response = await client.get(`/api/projects/${projectId}/milestones/${milestoneId}/tasks`);
  return response.data;
};

export const createMilestoneTask = async (
  projectId: number,
  milestoneId: number,
  payload: MilestoneTaskRequest
): Promise<MilestoneTask> => {
  const response = await client.post(
    `/api/projects/${projectId}/milestones/${milestoneId}/tasks`,
    payload
  );
  return response.data;
};

export const updateMilestoneTask = async (
  projectId: number,
  milestoneId: number,
  taskId: number,
  payload: MilestoneTaskRequest
): Promise<MilestoneTask> => {
  const response = await client.put(
    `/api/projects/${projectId}/milestones/${milestoneId}/tasks/${taskId}`,
    payload
  );
  return response.data;
};
