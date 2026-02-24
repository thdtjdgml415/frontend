import type { CatalogAppItem } from '@/entities/catalog-app/model/types';
import { CatalogAppCard } from '@/entities/catalog-app/ui/catalog-app-card';

type CatalogGridProps = {
  items: CatalogAppItem[];
  onOpenVoice?: (app: CatalogAppItem) => void;
};

export function CatalogGrid({
  items,
  onOpenVoice,
}: CatalogGridProps) {
  return (
    <section
      className="grid gap-4"
      style={{
        gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))',
      }}
    >
      {items.map((app) => (
        <CatalogAppCard
          key={app.appId}
          app={app}
          onOpenVoice={onOpenVoice}
        />
      ))}
    </section>
  );
}
