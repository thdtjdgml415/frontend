import { useQuery } from '@tanstack/react-query';
import { fetchMe } from '@/shared/api/client';

export function useSessionQuery() {
  return useQuery({
    queryKey: ['auth', 'me'],
    queryFn: fetchMe,
    retry: false,
  });
}
