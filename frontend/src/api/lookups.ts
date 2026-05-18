import { client } from './client';

export interface LookupOption {
  id: number;
  name: string;
}

type UserLookupResponse = {
  id: number;
  fullName: string;
  role: string;
};

export const getClients = async (): Promise<LookupOption[]> => {
  const response = await client.get<LookupOption[]>('/api/clients');
  return response.data;
};

export const getProjectLeaders = async (): Promise<LookupOption[]> => {
  const response = await client.get<UserLookupResponse[]>('/api/users');
  return response.data
    .filter((user) => user.role === 'PROJECT_LEADER')
    .map((user) => ({
      id: user.id,
      name: user.fullName,
    }));
};
