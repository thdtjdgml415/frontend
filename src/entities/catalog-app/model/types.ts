export type CatalogAppItem = {
  appId: number;
  name: string;
  type: string | null;
  isFree: boolean | null;
  headerImage: string | null;
  price: {
    currency: string | null;
    initial: number | null;
    final: number | null;
    discountPercent: number | null;
  };
  releaseDate: {
    text: string | null;
    comingSoon: boolean | null;
  };
  activeRoomCount: number;
  genres: Array<{ id: string; description: string }>;
  categories: Array<{ id: number; description: string }>;
};

export type CatalogAppsQueryParams = {
  page: number;
  limit: number;
  order?: 'asc' | 'desc';
  search?: string;
  type?: string;
  genre?: string;
  isFree?: boolean;
  released?: boolean;
};

export type CatalogAppsPageResponse = {
  page: number;
  pageSize: number;
  total: number;
  items: CatalogAppItem[];
  hasNextPage: boolean;
};
