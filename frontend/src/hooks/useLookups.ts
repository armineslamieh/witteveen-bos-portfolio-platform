import { useQuery } from '@tanstack/react-query';
import { getClients, getProjectLeaders, type LookupOption } from '../api/lookups';
import { useAuthStore } from '../store/authStore';

export const useClientOptions = () => {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated());

  return useQuery<LookupOption[]>({
    queryKey: ['lookups', 'clients'],
    queryFn: getClients,
    staleTime: 5 * 60 * 1000,
    enabled: isAuthenticated,
  });
};

export const useProjectLeaderOptions = () => {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated());

  return useQuery<LookupOption[]>({
    queryKey: ['lookups', 'project-leaders'],
    queryFn: getProjectLeaders,
    staleTime: 5 * 60 * 1000,
    enabled: isAuthenticated,
  });
};
