import { apiGet, apiPost, apiPut } from '@/shared/api/client';
import { endpoints } from '@/shared/api/endpoints';
import type {
  ActiveVoiceRoomResponse,
  CreateBlockRequest,
  CreateBlockResponse,
  JoinOrCreateVoiceRoomRequest,
  JoinOrCreateVoiceRoomResponse,
  LeaveRoomResponse,
  ReportRequest,
  ReportResponse,
  ToggleMuteResponse,
  UpdatePeerVolumeRequest,
  UpdatePeerVolumeResponse,
  VoiceRoomDetailResponse,
} from '@/features/voice-room/model/types';

export function getActiveVoiceRoom() {
  return apiGet<ActiveVoiceRoomResponse>('/v1/voice/rooms/active');
}

export function joinOrCreateVoiceRoom(payload: JoinOrCreateVoiceRoomRequest) {
  return apiPost<JoinOrCreateVoiceRoomResponse, JoinOrCreateVoiceRoomRequest>(
    endpoints.voiceJoinOrCreate,
    payload,
  );
}

export function createVoiceRoom(payload: JoinOrCreateVoiceRoomRequest) {
  return apiPost<JoinOrCreateVoiceRoomResponse, JoinOrCreateVoiceRoomRequest>(
    endpoints.voiceRooms,
    payload,
  );
}

export function getVoiceRoom(roomId: string) {
  return apiGet<VoiceRoomDetailResponse>(`/v1/voice/rooms/${roomId}`);
}

export function leaveVoiceRoom(roomId: string) {
  return apiPost<LeaveRoomResponse>(`/v1/voice/rooms/${roomId}/leave`);
}

export function nextVoiceRoom(roomId: string) {
  return apiPost<JoinOrCreateVoiceRoomResponse>(`/v1/voice/rooms/${roomId}/next`);
}

export function toggleMute(roomId: string) {
  return apiPost<ToggleMuteResponse>(`/v1/voice/rooms/${roomId}/mute`);
}

export function updatePeerVolume(
  roomId: string,
  targetUserId: string,
  payload: UpdatePeerVolumeRequest,
) {
  return apiPut<UpdatePeerVolumeResponse, UpdatePeerVolumeRequest>(
    `/v1/voice/rooms/${roomId}/peers/${targetUserId}/volume`,
    payload,
  );
}

export function submitReport(payload: ReportRequest) {
  return apiPost<ReportResponse, ReportRequest>('/v1/moderation/reports', payload);
}

export function blockUser(userId: string, payload: CreateBlockRequest) {
  return apiPost<CreateBlockResponse, CreateBlockRequest>(`/v1/users/${userId}/blocks`, payload);
}
