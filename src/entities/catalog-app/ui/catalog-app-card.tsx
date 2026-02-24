import type { CatalogAppItem } from '@/entities/catalog-app/model/types';
import { Badge } from '@/shared/ui/badge';
import { Button } from '@/shared/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/ui/card';
import { Tooltip } from '@/shared/ui/tooltip';

type CatalogAppCardProps = {
  app: CatalogAppItem;
  onOpenVoice?: (app: CatalogAppItem) => void;
};

export function CatalogAppCard({
  app,
  onOpenVoice,
}: CatalogAppCardProps) {
  const priceText = formatPrice(app.price.currency, app.price.final);
  const releaseText = app.releaseDate.text ?? '-';
  const combinedTags = [
    ...app.genres.map((genre) => ({
      key: `genre-${app.appId}-${genre.id}`,
      label: genre.description,
      kind: '장르',
    })),
    ...app.categories.map((category) => ({
      key: `category-${app.appId}-${category.id}`,
      label: category.description,
      kind: '카테고리',
    })),
  ];

  const visibleTags = combinedTags.slice(0, 3);
  const hiddenTags = combinedTags.slice(3);

  return (
    <Card className="h-full overflow-hidden border-border/70 bg-card/80">
      <div className="aspect-video w-full overflow-hidden bg-muted">
        {app.headerImage ? (
          <img
            className="h-full w-full object-cover"
            src={app.headerImage}
            alt={`${app.name} header`}
            loading="lazy"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-xs text-muted-foreground">
            No image
          </div>
        )}
      </div>
      <CardHeader className="pb-2">
        <CardTitle className="line-clamp-2 text-base">
          {app.name || `App ${app.appId}`}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-2 pt-0">
        <div className="flex flex-wrap gap-2">
          <Badge variant="secondary">가격 {priceText}</Badge>
          <Badge variant="secondary">발매 {releaseText}</Badge>
          <Badge variant="secondary">현재 방 {app.activeRoomCount}개</Badge>
          {app.releaseDate.comingSoon ? (
            <Badge variant="outline">coming soon</Badge>
          ) : null}
        </div>
        <div className="flex flex-wrap gap-2">
          {visibleTags.map((tag) => (
            <Badge key={tag.key} variant="outline">
              {tag.label}
            </Badge>
          ))}
          {hiddenTags.length > 0 ? (
            <Tooltip
              content={
                <span className="flex max-w-xs flex-wrap gap-1">
                  {hiddenTags.map((tag) => (
                    <Badge key={`hidden-${tag.key}`} variant="outline">
                      {tag.kind}: {tag.label}
                    </Badge>
                  ))}
                </span>
              }
            >
              <button
                type="button"
                className="inline-flex items-center rounded-md border px-2 py-0.5 text-xs font-medium text-foreground"
              >
                +{hiddenTags.length}
              </button>
            </Tooltip>
          ) : null}
        </div>
        <Button
          className="mt-2 w-full"
          onClick={() => onOpenVoice?.(app)}
        >
          랜덤채팅 입장
        </Button>
      </CardContent>
    </Card>
  );
}

function formatPrice(currency: string | null, value: number | null): string {
  if (value === null || value === undefined) {
    return '-';
  }

  return currency ? `${currency} ${value}` : String(value);
}
