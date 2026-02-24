import { useInfiniteQuery } from '@tanstack/react-query';
import { fetchCatalogApps } from '@/entities/catalog-app/api/fetch-catalog-apps';

type CatalogFilters = {
  search?: string;
  type?: string;
  genre?: string;
};

const PAGE_SIZE = 24;

export function useInfiniteCatalogApps(filters: CatalogFilters = {}) {
  const normalizedSearch = filters.search?.trim() || undefined;

  return useInfiniteQuery({
    queryKey: ['catalog-apps', { ...filters, search: normalizedSearch }],
    initialPageParam: 1,
    refetchInterval: 3000,
    refetchIntervalInBackground: true,
    queryFn: ({ pageParam }) =>
      fetchCatalogApps({
        page: pageParam,
        limit: PAGE_SIZE,
        search: normalizedSearch,
        type: filters.type,
        genre: filters.genre,
      }),
    getNextPageParam: (lastPage) => {
      if (!lastPage.hasNextPage) {
        return undefined;
      }

      return lastPage.page + 1;
    },
  });
}
