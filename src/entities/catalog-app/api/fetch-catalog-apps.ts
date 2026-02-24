import { apiGet } from '@/shared/api/client';
import { endpoints } from '@/shared/api/endpoints';
import type { CatalogAppsPageResponse, CatalogAppsQueryParams } from '@/entities/catalog-app/model/types';

type CatalogApiResponse = {
  page: number;
  pageSize: number;
  total: number;
  items: CatalogAppsPageResponse['items'];
};

export async function fetchCatalogApps(params: CatalogAppsQueryParams): Promise<CatalogAppsPageResponse> {
  const searchParams = new URLSearchParams();

  searchParams.set('page', String(params.page));
  searchParams.set('pageSize', String(params.limit));
  searchParams.set('limit', String(params.limit));

  if (params.search) {
    searchParams.set('query', params.search);
    searchParams.set('search', params.search);
  }

  if (params.type) {
    searchParams.set('type', params.type);
  }

  if (params.genre) {
    searchParams.set('genre', params.genre);
  }

  if (typeof params.isFree === 'boolean') {
    searchParams.set('isFree', String(params.isFree));
  }

  if (typeof params.released === 'boolean') {
    searchParams.set('released', String(params.released));
  }

  if (params.order) {
    searchParams.set('order', params.order);
  }

  const response = await apiGet<CatalogApiResponse>(`${endpoints.catalogApps}?${searchParams.toString()}`);
  const hasNextPage = response.page * response.pageSize < response.total;

  return {
    ...response,
    items: response.items.map((item) => ({
      ...item,
      headerImage: item.headerImage ?? null,
      price: {
        currency: item.price?.currency ?? null,
        initial: item.price?.initial ?? null,
        final: item.price?.final ?? null,
        discountPercent: item.price?.discountPercent ?? null,
      },
      releaseDate: {
        text: item.releaseDate?.text ?? null,
        comingSoon: item.releaseDate?.comingSoon ?? null,
      },
      activeRoomCount: Number(item.activeRoomCount ?? 0),
      genres: Array.isArray(item.genres) ? item.genres : [],
      categories: Array.isArray(item.categories) ? item.categories : [],
    })),
    hasNextPage,
  };
}
