import { useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { LogoutButton } from '@/features/auth/logout/ui/logout-button';
import { useSessionQuery } from '@/features/auth/session-check/model/use-session-query';
import { VoiceRoomPanel } from '@/widgets/voice-room/ui/voice-room-panel';
import type { CatalogAppItem } from '@/entities/catalog-app/model/types';
import { Button } from '@/shared/ui/button';

export function VoicePage() {
  const { data } = useSessionQuery();
  const [searchParams] = useSearchParams();

  const appIdRaw = searchParams.get('appId');
  const appName = searchParams.get('name') ?? '선택된 게임';
  const appId = Number(appIdRaw ?? 0);

  const selectedGame = useMemo<CatalogAppItem | null>(() => {
    if (!Number.isInteger(appId) || appId <= 0) {
      return null;
    }

    return {
      appId,
      name: appName,
      type: null,
      isFree: null,
      headerImage: null,
      price: {
        currency: null,
        initial: null,
        final: null,
        discountPercent: null,
      },
      releaseDate: {
        text: null,
        comingSoon: null,
      },
      activeRoomCount: 0,
      genres: [],
      categories: [],
    };
  }, [appId, appName]);

  return (
    <main className="mx-auto max-w-5xl px-4 py-6 sm:px-8 sm:py-8">
      <header className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border/70 bg-card/70 p-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">보이스 채팅</h1>
          <p className="mt-1 text-xs text-muted-foreground sm:text-sm">
            SteamID: {data?.steamId ?? 'unknown'}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button asChild variant="outline">
            <Link to="/main">게임 목록으로</Link>
          </Button>
          <LogoutButton />
        </div>
      </header>

      {!selectedGame ? (
        <section className="rounded-xl border border-border/70 bg-card/70 p-6 text-sm text-muted-foreground">
          게임을 먼저 선택해야 합니다. 게임 목록에서 "보이스 채팅" 버튼으로 진입하세요.
        </section>
      ) : (
        <VoiceRoomPanel selectedGame={selectedGame} currentUserId={data?.steamId ?? ''} />
      )}
    </main>
  );
}
