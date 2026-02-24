import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useMutation } from '@tanstack/react-query';
import { LogoutButton } from '@/features/auth/logout/ui/logout-button';
import { useSessionQuery } from '@/features/auth/session-check/model/use-session-query';
import { useDebouncedValue } from '@/shared/lib/use-debounced-value';
import { Input } from '@/shared/ui/input';
import { CatalogFeed } from '@/widgets/catalog-feed/ui/catalog-feed';
import type { CatalogAppItem } from '@/entities/catalog-app/model/types';
import { getActiveVoiceRoom } from '@/features/voice-room/api/voice-room-api';
import type { ActiveVoiceRoomResponse } from '@/features/voice-room/model/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/ui/card';
import { Button } from '@/shared/ui/button';

export function MainPage() {
  const { data } = useSessionQuery();
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [pendingGame, setPendingGame] = useState<CatalogAppItem | null>(null);
  const [activeRoomInfo, setActiveRoomInfo] = useState<ActiveVoiceRoomResponse>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const debouncedSearch = useDebouncedValue(search, 300);

  const activeRoomMutation = useMutation({
    mutationFn: () => getActiveVoiceRoom(),
    onSuccess: (room) => {
      setActiveRoomInfo(room);
      if (room) {
        setConfirmOpen(true);
        return;
      }

      if (pendingGame) {
        goToVoicePage(pendingGame);
      }
    },
    onError: () => {
      if (pendingGame) {
        goToVoicePage(pendingGame);
      }
    },
  });

  function goToVoicePage(app: CatalogAppItem) {
    const params = new URLSearchParams({
      appId: String(app.appId),
      name: app.name,
    });
    navigate(`/main/voice?${params.toString()}`);
  }

  return (
    <main className="mx-auto max-w-7xl px-4 py-6 sm:px-8 sm:py-8">
      <header className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border/70 bg-card/70 p-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
            게임 카탈로그
          </h1>
          <p className="mt-1 text-xs text-muted-foreground sm:text-sm">
            SteamID: {data?.steamId ?? 'unknown'}
          </p>
        </div>
        <LogoutButton />
      </header>
      <section className="mb-4 rounded-xl border border-border/70 bg-card/70 p-4">
        <label
          htmlFor="catalog-search"
          className="mb-2 block text-sm font-medium"
        >
          검색
        </label>
        <Input
          id="catalog-search"
          placeholder="게임 이름으로 검색"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
      </section>
      <CatalogFeed
        search={debouncedSearch.trim()}
        onOpenVoice={(app) => {
          setPendingGame(app);
          activeRoomMutation.mutate();
        }}
      />

      {confirmOpen && pendingGame && activeRoomInfo ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 px-4">
          <Card className="w-full max-w-lg border-border/70 bg-card">
            <CardHeader>
              <CardTitle>현재 입장 중인 방이 있습니다</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm text-muted-foreground">
                현재 참여 중인 게임 방:
              </p>
              <div className="rounded-md border border-border/70 bg-background/40 p-3 text-sm">
                <p>게임: {activeRoomInfo.appName ?? `App ${activeRoomInfo.appId}`}</p>
                <p>appid: {activeRoomInfo.appId}</p>
                <p>roomId: {activeRoomInfo.roomId}</p>
              </div>
              <p className="text-sm">
                새로운 게임 방으로 입장하면 현재 방에서 자동으로 나가게 됩니다.
              </p>
              <div className="flex items-center justify-end gap-2">
                <Button
                  variant="outline"
                  onClick={() => {
                    setConfirmOpen(false);
                    setPendingGame(null);
                  }}
                >
                  취소
                </Button>
                <Button
                  onClick={() => {
                    setConfirmOpen(false);
                    goToVoicePage(pendingGame);
                  }}
                >
                  입장
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      ) : null}
    </main>
  );
}
