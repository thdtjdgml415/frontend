import { env } from '@/shared/config/env';
import { endpoints } from '@/shared/api/endpoints';
import type { AuthSession } from '@/shared/types/api';

export class ApiRequestError extends Error {
  status: number;
  code?: string;
  payload?: unknown;

  constructor(message: string, status: number, code?: string, payload?: unknown) {
    super(message);
    this.name = 'ApiRequestError';
    this.status = status;
    this.code = code;
    this.payload = payload;
  }
}

async function parseJson<T>(response: Response): Promise<T> {
  const contentType = response.headers.get('content-type') ?? '';
  if (!contentType.includes('application/json')) {
    throw new Error('JSON 응답이 아닙니다.');
  }

  return (await response.json()) as T;
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${env.apiBaseUrl}${path}`, {
    credentials: 'include',
    ...init,
  });

  if (response.status === 401) {
    throw new ApiRequestError('UNAUTHORIZED', 401, 'UNAUTHORIZED');
  }

  if (!response.ok) {
    let message = `요청 실패: ${response.status}`;
    let code: string | undefined;
    let payload: unknown;

    try {
      const data = (await parseJson<{ message?: unknown }>(response)) as {
        message?: unknown;
      };
      payload = data;
      const errorMessage = data.message;
      if (typeof errorMessage === 'string') {
        message = errorMessage;
      } else if (
        errorMessage &&
        typeof errorMessage === 'object' &&
        'message' in errorMessage &&
        typeof (errorMessage as { message?: unknown }).message === 'string'
      ) {
        message = (errorMessage as { message: string }).message;
      }

      if (
        errorMessage &&
        typeof errorMessage === 'object' &&
        'code' in errorMessage &&
        typeof (errorMessage as { code?: unknown }).code === 'string'
      ) {
        code = (errorMessage as { code: string }).code;
      }
    } catch {
      // keep generic failure if response body is not parseable JSON
    }

    throw new ApiRequestError(message, response.status, code, payload);
  }

  return parseJson<T>(response);
}

export function apiGet<T>(pathWithQuery: string): Promise<T> {
  return request<T>(pathWithQuery);
}

export function apiPost<TResponse, TBody = unknown>(
  path: string,
  body?: TBody,
): Promise<TResponse> {
  return request<TResponse>(path, {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
    },
    body: body ? JSON.stringify(body) : undefined,
  });
}

export function apiPut<TResponse, TBody = unknown>(
  path: string,
  body: TBody,
): Promise<TResponse> {
  return request<TResponse>(path, {
    method: 'PUT',
    headers: {
      'content-type': 'application/json',
    },
    body: JSON.stringify(body),
  });
}

export function fetchMe(): Promise<AuthSession> {
  return request<AuthSession>(endpoints.authMe);
}

export async function postLogout(): Promise<void> {
  await fetch(`${env.apiBaseUrl}${endpoints.authLogout}`, {
    method: 'POST',
    credentials: 'include',
  });
}
