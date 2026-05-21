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
  clientEmail?: string;
  clientPhone?: string;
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
  shortName: string;
  description: string;
  client: string;
  clientId: number;
  clientEmail: string;
  clientPhone: string;
  country: string;
  lead: string;
  leadUserId: number;
  phase: 'NEW_REQUEST' | 'PROPOSAL' | 'EXECUTION' | 'EVALUATION' | 'DONE';
  status: 'ON_TRACK' | 'MONITOR' | 'AT_RISK' | 'DELAYED';
  complexity: boolean;
  complexityRating?: 'LOW' | 'MEDIUM' | 'HIGH' | 'VERY_HIGH';
  members: ProjectMember[];
}

export interface ProjectCreationWorkspacePayload {
  name: string;
  shortName: string;
  country: string;
  clientName: string;
  clientEmail: string;
  clientPhone: string;
}

export interface ProjectDocument {
  id: number;
  fileName: string;
  url: string;
}

export interface ProjectDocumentPayload {
  fileName: string;
  url: string;
}

const mapProject = (project: ProjectApiResponse): Project => {
  return {
    id: project.id,
    name: project.name,
    code: String(project.code),
    shortName: project.shortName ?? '',
    description: project.description ?? '',
    client: project.clientName,
    clientId: project.clientId,
    clientEmail: project.clientEmail ?? '',
    clientPhone: project.clientPhone ?? '',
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

export const getAllProjects = (): Promise<Project[]> => {
  return client
    .get<ProjectApiResponse[]>('/api/projects')
    .then((res) => res.data.map(mapProject));
};

export const updateProjectCreationDetails = async (
  projectId: number,
  payload: ProjectCreationWorkspacePayload
): Promise<Project> => {
  const response = await client.put<ProjectApiResponse>(
    `/api/projects/${projectId}/creation-details`,
    payload
  );
  return mapProject(response.data);
};

export const getProjectDocuments = async (projectId: number): Promise<ProjectDocument[]> => {
  const response = await client.get<ProjectDocument[]>(`/api/projects/${projectId}/documents`);
  return response.data;
};

export const addProjectDocument = async (
  projectId: number,
  payload: ProjectDocumentPayload
): Promise<ProjectDocument> => {
  const response = await client.post<ProjectDocument>(
    `/api/projects/${projectId}/documents`,
    payload
  );
  return response.data;
};
