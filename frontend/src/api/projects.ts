/**
 * Projects API - API functions for project endpoints
 */

import { client } from './client';

type ProjectApiResponse = {
  id: number;
  code: number;
  name: string;
  shortName?: string;
  description?: string;
  clientName: string;
  clientId: number;
  leadName: string;
  leadUserId: number;
  phase: 'NEW_REQUEST' | 'PROPOSAL' | 'EXECUTION' | 'EVALUATION' | 'DONE';
  status: 'ON_TRACK' | 'MONITOR' | 'AT_RISK' | 'DELAYED';
  isComplex: boolean;
  country: string;
  complexityRating?: 'LOW' | 'MEDIUM' | 'HIGH' | 'VERY_HIGH';
  complexityDescription?: string;
  members?: Array<{
    id: number;
    name: string;
    role: string;
  }>;
};

export interface ProjectMember {
  id: number;
  name: string;
  role: string;
}

export interface Project {
  id: number;
  name: string;
  code: string;
  description: string;
  client: string;
  country: string;
  lead: string;
  leadUserId: number;
  phase: 'NEW_REQUEST' | 'PROPOSAL' | 'EXECUTION' | 'EVALUATION' | 'DONE';
  status: 'ON_TRACK' | 'MONITOR' | 'AT_RISK' | 'DELAYED';
  complexity: boolean;
  complexityRating?: 'LOW' | 'MEDIUM' | 'HIGH' | 'VERY_HIGH';
  members: ProjectMember[];
}

const mapProject = (project: ProjectApiResponse): Project => {
  return {
    id: project.id,
    name: project.name,
    code: String(project.code),
    description: project.description ?? '',
    client: project.clientName,
    country: project.country,
    lead: project.leadName,
    leadUserId: project.leadUserId,
    phase: project.phase,
    status: project.status,
    complexity: project.isComplex,
    complexityRating: project.complexityRating,
    members: project.members ?? [],
  };
};

export const getProject = (projectId: number): Promise<Project> => {
  return client
    .get<ProjectApiResponse>(`/api/projects/${projectId}`)
    .then((res) => mapProject(res.data));
};

export const getAllProjects = (): Promise<Project[]> => {
  return client
    .get<ProjectApiResponse[]>('/api/projects')
    .then((res) => res.data.map(mapProject));
};
