/**
 * Projects API - API functions for project endpoints
 */

import { client } from './client';

export interface Project {
  id: number;
  name: string;
  code: string;
  description: string;
  client: string;
  country: string;
  lead: string;
  phase: 'NEW_REQUEST' | 'PROPOSAL' | 'EXECUTION' | 'EVALUATION' | 'DONE';
  complexity: boolean;
  complexityRating?: 'LOW' | 'MEDIUM' | 'HIGH' | 'VERY_HIGH';
}

export const getProject = (projectId: number): Promise<Project> => {
  return client.get(`/api/projects/${projectId}`).then((res) => res.data);
};

export const getAllProjects = (): Promise<Project[]> => {
  return client.get('/api/projects').then((res) => res.data);
};
