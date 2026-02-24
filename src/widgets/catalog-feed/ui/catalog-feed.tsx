import { useMemo } from 'react';
import { useInfiniteCatalogApps } from '@/features/catalog/infinite-scroll/model/use-infinite-catalog-apps';
import { LoadMoreSentinel } from '@/features/catalog/infinite-scroll/ui/load-more-sentinel';
import { CatalogGrid } from '@/widgets/catalog-feed/ui/catalog-grid';
import { Button } from '@/shared/ui/button';
import { Skeleton } from '@/shared/ui/skeleton';
import type { CatalogAppItem } from '@/entities/catalog-app/model/types';

function CatalogSkeletonGrid() {
  return (
    <section
      className="grid gap-4"
      style={{
        gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))',
      }}
    >
      {Array.from({ length: 8 }, (_, index) => (
        <div key={index} className="space-y-2 rounded-xl border border-border/70 p-3">
          <Skeleton className="aspect-video w-full" />
          <Skeleton className="h-4 w-2/3" />
          <Skeleton className="h-4 w-1/2" />
        </div>
      ))}
    </section>
  );
}

type CatalogFeedProps = {
  search?: string;
  onOpenVoice?: (app: CatalogAppItem) => void;
};

export function CatalogFeed({
  search,
  onOpenVoice,
}: CatalogFeedProps) {
  const query = useInfiniteCatalogApps({ search });

  const items = useMemo(
    () => query.data?.pages.flatMap((page) => page.items) ?? [],
    [query.data?.pages],
  );

  if (query.isLoading) {
    return <CatalogSkeletonGrid />;
  }

  if (query.isError) {
    return (
      <section className="rounded-xl border border-destructive/50 bg-destructive/10 p-4">
        <p className="text-sm text-destructive">목록을 불러오지 못했습니다.</p>
        <Button className="mt-3" variant="outline" onClick={() => query.refetch()}>
          다시 시도
        </Button>
      </section>
    );
  }

  if (items.length === 0) {
    return (
      <section className="rounded-xl border border-dashed border-border p-8 text-center text-sm text-muted-foreground">
        표시할 항목이 없습니다.
      </section>
    );
  }

  return (
    <div className="space-y-4">
      <CatalogGrid
        items={items}
        onOpenVoice={onOpenVoice}
      />
      {query.isFetchingNextPage ? <CatalogSkeletonGrid /> : null}
      <LoadMoreSentinel
        enabled={Boolean(query.hasNextPage) && !query.isFetchingNextPage}
        onLoadMore={() => {
          void query.fetchNextPage();
        }}
      />
      {!query.hasNextPage ? (
        <p className="pb-4 text-center text-xs text-muted-foreground">마지막 페이지입니다.</p>
      ) : null}
    </div>
  );
}
