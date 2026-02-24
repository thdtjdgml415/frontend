export type JoinOrCreateVoiceRoomRequest = {
  appId: number;
};

export type JoinOrCreateVoiceRoomResponse = {
  roomId: string;
  appId: number;
  capacity: number;
  participantCount: number;
  joinMode: 'joined' | 'auto_created';
};

export type VoiceRoomParticipant = {
  userId: string;
  joinedAt: string;
};

export type VoicePeerVolume = {
  targetUserId: string;
  volumeLevel: number;
  updatedAt: string;
};

export type VoiceRoomDetailResponse = {
  roomId: string;
  appId: number;
  status: 'open' | 'active' | 'closed';
  capacity: number;
  participants: VoiceRoomParticipant[];
  peerVolumes: VoicePeerVolume[];
};

export type ToggleMuteResponse = {
  roomId: string;
  muted: boolean;
};

export type LeaveRoomResponse = {
  roomId: string;
  appId: number;
  remainingParticipantCount: number;
};

export type UpdatePeerVolumeRequest = {
  volumeLevel: number;
};

export type UpdatePeerVolumeResponse = {
  roomId: string;
  ownerUserId: string;
  targetUserId: string;
  volumeLevel: number;
};

export type ReportRequest = {
  roomId?: string;
  sessionId?: string;
  targetUserId: string;
  reason: string;
  detail?: string;
};

export type ReportResponse = {
  reportId: number;
};

export type CreateBlockRequest = {
  blockedUserId: string;
};

export type CreateBlockResponse = {
  blockerUserId: string;
  blockedUserId: string;
  created: boolean;
};

export type ActiveVoiceRoomResponse = {
  roomId: string;
  appId: number;
  appName: string | null;
} | null;
