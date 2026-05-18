import { useQuery } from '@tanstack/react-query';
import { getClients, getProjectLeaders, type LookupOption } from '../api/lookups';

export const useClientOptions = () => {
  return useQuery<LookupOption[]>({
    queryKey: ['lookups', 'clients'],
    queryFn: getClients,
    staleTime: 5 * 60 * 1000,
  });
};

export const useProjectLeaderOptions = () => {
  return useQuery<LookupOption[]>({
    queryKey: ['lookups', 'project-leaders'],
    queryFn: getProjectLeaders,
    staleTime: 5 * 60 * 1000,
  });
};
