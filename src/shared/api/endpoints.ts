import { env } from '@/shared/config/env';

export const endpoints = {
  health: `${env.apiBaseUrl}/health`,
  authSteam: `${env.apiBaseUrl}/auth/steam`,
  authMe: '/auth/me',
  authLogout: '/auth/logout',
  catalogApps: '/catalog/apps',
  voiceRooms: '/v1/voice/rooms',
  voiceJoinOrCreate: '/v1/voice/rooms/join-or-create',
} as const;
