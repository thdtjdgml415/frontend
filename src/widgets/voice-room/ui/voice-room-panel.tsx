import { useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Badge } from '@/shared/ui/badge';
import { Button } from '@/shared/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/ui/card';
import { Input } from '@/shared/ui/input';
import {
  blockUser,
  createVoiceRoom,
  getVoiceRoom,
  joinOrCreateVoiceRoom,
  leaveVoiceRoom,
  nextVoiceRoom,
  submitReport,
  toggleMute,
  updatePeerVolume,
} from '@/features/voice-room/api/voice-room-api';
import type { CatalogAppItem } from '@/entities/catalog-app/model/types';
import type { VoiceRoomDetailResponse } from '@/features/voice-room/model/types';
import { ApiRequestError } from '@/shared/api/client';
import { env } from '@/shared/config/env';

type VoiceRoomPanelProps = {
  selectedGame: CatalogAppItem | null;
  currentUserId: string;
};

const ROOM_QUERY_KEY = (roomId: string | null) => ['voice-room', roomId] as const;

export function VoiceRoomPanel({ selectedGame, currentUserId }: VoiceRoomPanelProps) {
  const queryClient = useQueryClient();
  const [roomId, setRoomId] = useState<string | null>(null);
  const [message, setMessage] = useState<string>('');
  const [reportReason, setReportReason] = useState('abuse');
  const [reportTargetUserId, setReportTargetUserId] = useState('');
  const [blockTargetUserId, setBlockTargetUserId] = useState('');

  const roomQuery = useQuery({
    queryKey: ROOM_QUERY_KEY(roomId),
    queryFn: () => getVoiceRoom(roomId as string),
    enabled: Boolean(roomId),
    refetchInterval: roomId ? 3000 : false,
  });

  const participants = roomQuery.data?.participants ?? [];
  const peerVolumes = roomQuery.data?.peerVolumes ?? [];

  const volumeMap = useMemo(() => {
    const map = new Map<string, number>();
    for (const row of peerVolumes) {
      map.set(row.targetUserId, row.volumeLevel);
    }
    return map;
  }, [peerVolumes]);

  const joinMutation = useMutation({
    mutationFn: () => {
      if (!selectedGame) {
        throw new Error('먼저 게임을 선택해주세요.');
      }
      return joinOrCreateVoiceRoom({ appId: selectedGame.appId });
    },
    onSuccess: (data) => {
      setRoomId(data.roomId);
      setMessage(
        data.joinMode === 'auto_created'
          ? '입장 가능한 방이 없어 새 방을 만들고 입장했습니다.'
          : '기존 방에 입장했습니다.',
      );
      void queryClient.invalidateQueries({ queryKey: ROOM_QUERY_KEY(data.roomId) });
    },
    onError: (error) => {
      if (error instanceof ApiRequestError && error.code === 'ACTIVE_ROOM_EXISTS') {
        setMessage('이미 활성 방에 참여 중입니다. 현재 방을 종료한 뒤 다시 시도하세요.');
        return;
      }
      setMessage(formatApiError(error, '입장에 실패했습니다.'));
    },
  });

  const createMutation = useMutation({
    mutationFn: () => {
      if (!selectedGame) {
        throw new Error('먼저 게임을 선택해주세요.');
      }
      return createVoiceRoom({ appId: selectedGame.appId });
    },
    onSuccess: (data) => {
      setRoomId(data.roomId);
      setMessage('새 보이스 방을 생성하고 입장했습니다.');
      void queryClient.invalidateQueries({ queryKey: ROOM_QUERY_KEY(data.roomId) });
    },
    onError: (error) => {
      if (error instanceof ApiRequestError && error.code === 'ACTIVE_ROOM_EXISTS') {
        setMessage('이미 활성 방에 참여 중입니다. 현재 방을 종료한 뒤 다시 시도하세요.');
        return;
      }
      setMessage(formatApiError(error, '방 생성에 실패했습니다.'));
    },
  });

  const leaveMutation = useMutation({
    mutationFn: () => {
      if (!roomId) {
        throw new Error('활성 방이 없습니다.');
      }
      return leaveVoiceRoom(roomId);
    },
    onSuccess: () => {
      setMessage('방에서 나왔습니다.');
      setRoomId(null);
    },
    onError: (error) => {
      setMessage(formatApiError(error, '방 나가기에 실패했습니다.'));
    },
  });

  const nextMutation = useMutation({
    mutationFn: () => {
      if (!roomId) {
        throw new Error('활성 방이 없습니다.');
      }
      return nextVoiceRoom(roomId);
    },
    onSuccess: (data) => {
      setRoomId(data.roomId);
      setMessage('다음 방으로 이동했습니다.');
      void queryClient.invalidateQueries({ queryKey: ROOM_QUERY_KEY(data.roomId) });
    },
    onError: (error) => {
      setMessage(formatApiError(error, '다음 방 이동에 실패했습니다.'));
    },
  });

  const muteMutation = useMutation({
    mutationFn: () => {
      if (!roomId) {
        throw new Error('활성 방이 없습니다.');
      }
      return toggleMute(roomId);
    },
    onSuccess: (data) => {
      setMessage(data.muted ? '마이크를 음소거했습니다.' : '마이크 음소거를 해제했습니다.');
    },
    onError: (error) => {
      setMessage(formatApiError(error, '음소거 변경에 실패했습니다.'));
    },
  });

  const reportMutation = useMutation({
    mutationFn: () => {
      if (!reportTargetUserId.trim()) {
        throw new Error('신고할 사용자 ID를 입력해주세요.');
      }

      return submitReport({
        roomId: roomId ?? undefined,
        targetUserId: reportTargetUserId.trim(),
        reason: reportReason.trim() || 'abuse',
      });
    },
    onSuccess: (data) => {
      setMessage(`신고가 접수되었습니다. reportId=${data.reportId}`);
      setReportTargetUserId('');
    },
    onError: (error) => {
      setMessage(formatApiError(error, '신고 접수에 실패했습니다.'));
    },
  });

  const blockMutation = useMutation({
    mutationFn: () => {
      if (!blockTargetUserId.trim()) {
        throw new Error('차단할 사용자 ID를 입력해주세요.');
      }

      return blockUser(currentUserId, { blockedUserId: blockTargetUserId.trim() });
    },
    onSuccess: (data) => {
      setMessage(data.created ? '사용자를 차단했습니다.' : '이미 차단된 사용자입니다.');
      setBlockTargetUserId('');
    },
    onError: (error) => {
      setMessage(formatApiError(error, '차단에 실패했습니다.'));
    },
  });

  const handleVolumeChange = (targetUserId: string, nextLevel: number) => {
    if (!roomId) {
      setMessage('활성 방이 없습니다.');
      return;
    }

    void updatePeerVolume(roomId, targetUserId, { volumeLevel: Math.round(nextLevel) })
      .then(() => {
        void queryClient.invalidateQueries({ queryKey: ROOM_QUERY_KEY(roomId) });
      })
      .catch((error: unknown) => {
        setMessage(formatApiError(error, '볼륨 변경 실패'));
      });
  };

  const roomData: VoiceRoomDetailResponse | undefined = roomQuery.data;

  return (
    <Card className="border-border/70 bg-card/80">
      <CardHeader>
        <CardTitle className="text-lg">보이스 랜덤 채팅 (MVP)</CardTitle>
        <p className="text-xs text-muted-foreground">
          API: {env.apiBaseUrl}
        </p>
      </CardHeader>
      <CardContent className="space-y-4">
        <section className="rounded-lg border border-border/70 bg-background/40 p-3">
          <p className="text-sm text-muted-foreground">선택된 게임</p>
          <p className="mt-1 text-base font-semibold">
            {selectedGame ? `${selectedGame.name} (appid: ${selectedGame.appId})` : '아직 선택 안됨'}
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <Button
              variant="secondary"
              onClick={() => {
                createMutation.mutate();
              }}
              disabled={!selectedGame || createMutation.isPending}
            >
              방 생성
            </Button>
            <Button
              onClick={() => {
                joinMutation.mutate();
              }}
              disabled={!selectedGame || joinMutation.isPending}
            >
              입장 (Join-or-Create)
            </Button>
            <Button
              variant="outline"
              onClick={() => {
                nextMutation.mutate();
              }}
              disabled={!roomId || nextMutation.isPending}
            >
              다음 방
            </Button>
            <Button
              variant="outline"
              onClick={() => {
                muteMutation.mutate();
              }}
              disabled={!roomId || muteMutation.isPending}
            >
              내 마이크 음소거 토글
            </Button>
            <Button
              variant="outline"
              onClick={() => {
                leaveMutation.mutate();
              }}
              disabled={!roomId || leaveMutation.isPending}
            >
              방 나가기
            </Button>
          </div>
        </section>

        <section className="rounded-lg border border-border/70 bg-background/40 p-3">
          <div className="mb-2 flex items-center justify-between">
            <h3 className="text-sm font-semibold">현재 방 상태</h3>
            {roomData ? (
              <div className="flex items-center gap-2">
                <Badge variant="secondary">roomId: {roomData.roomId.slice(0, 8)}...</Badge>
                <Badge variant="secondary">{roomData.participants.length}/{roomData.capacity}</Badge>
                <Badge variant="outline">{roomData.status}</Badge>
              </div>
            ) : null}
          </div>

          {!roomId ? (
            <p className="text-sm text-muted-foreground">아직 입장한 방이 없습니다.</p>
          ) : roomQuery.isLoading ? (
            <p className="text-sm text-muted-foreground">방 정보를 불러오는 중...</p>
          ) : roomQuery.isError ? (
            <p className="text-sm text-destructive">방 정보를 불러오지 못했습니다.</p>
          ) : (
            <div className="space-y-3">
              {participants.length === 0 ? (
                <p className="text-sm text-muted-foreground">참여자가 없습니다.</p>
              ) : (
                participants.map((participant) => {
                  const isMe = participant.userId === currentUserId;
                  const currentVolume = volumeMap.get(participant.userId) ?? 100;

                  return (
                    <div
                      key={participant.userId}
                      className="rounded-md border border-border/60 p-3"
                    >
                      <div className="mb-2 flex items-center justify-between gap-2">
                        <div>
                          <p className="text-sm font-medium">
                            {participant.userId}
                            {isMe ? ' (나)' : ''}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            joined: {new Date(participant.joinedAt).toLocaleTimeString()}
                          </p>
                        </div>
                        {!isMe ? <Badge variant="outline">상대 볼륨 제어</Badge> : null}
                      </div>

                      {!isMe ? (
                        <div className="space-y-1">
                          <input
                            type="range"
                            min={0}
                            max={200}
                            step={1}
                            value={currentVolume}
                            onChange={(event) => {
                              handleVolumeChange(participant.userId, Number(event.target.value));
                            }}
                            className="w-full"
                          />
                          <p className="text-xs text-muted-foreground">현재 볼륨: {currentVolume}%</p>
                        </div>
                      ) : null}
                    </div>
                  );
                })
              )}
            </div>
          )}
        </section>

        <section className="grid gap-3 rounded-lg border border-border/70 bg-background/40 p-3 sm:grid-cols-2">
          <div className="space-y-2">
            <h3 className="text-sm font-semibold">신고</h3>
            <Input
              placeholder="신고 대상 사용자 ID"
              value={reportTargetUserId}
              onChange={(event) => setReportTargetUserId(event.target.value)}
            />
            <Input
              placeholder="사유 (예: abuse, spam)"
              value={reportReason}
              onChange={(event) => setReportReason(event.target.value)}
            />
            <Button
              size="sm"
              onClick={() => {
                reportMutation.mutate();
              }}
              disabled={reportMutation.isPending}
            >
              신고 접수
            </Button>
          </div>

          <div className="space-y-2">
            <h3 className="text-sm font-semibold">차단</h3>
            <Input
              placeholder="차단 대상 사용자 ID"
              value={blockTargetUserId}
              onChange={(event) => setBlockTargetUserId(event.target.value)}
            />
            <Button
              size="sm"
              variant="outline"
              onClick={() => {
                blockMutation.mutate();
              }}
              disabled={blockMutation.isPending}
            >
              사용자 차단
            </Button>
          </div>
        </section>

        {message ? (
          <section className="rounded-md border border-border/70 bg-background/40 px-3 py-2 text-sm">
            {message}
          </section>
        ) : null}
      </CardContent>
    </Card>
  );
}

function formatApiError(error: unknown, fallback: string): string {
  if (error instanceof ApiRequestError) {
    const statusText = `status=${error.status}`;
    const codeText = error.code ? `, code=${error.code}` : '';
    const messageText = error.message ? `, message=${error.message}` : '';
    return `${fallback} (${statusText}${codeText}${messageText})`;
  }

  if (error instanceof Error) {
    return `${fallback} (message=${error.message})`;
  }

  return fallback;
}
