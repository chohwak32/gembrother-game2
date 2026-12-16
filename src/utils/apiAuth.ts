/**
 * 서버(Cloudflare Worker) 인증 토큰 보관/전송 유틸.
 * Worker 는 HMAC 서명이 검증된 토큰만 인정하며, 서명이 없거나 잘못된 토큰은 모두 거부한다.
 */

const ADMIN_TOKEN_KEY = 'gembrother_admin_token_v1';
const USER_TOKEN_KEY = 'gembrother_user_token_v1';

function readSession(key: string): string {
  try {
    return sessionStorage.getItem(key) || '';
  } catch {
    return '';
  }
}

function readLocal(key: string): string {
  try {
    return localStorage.getItem(key) || '';
  } catch {
    return '';
  }
}

export function saveAdminToken(token: string | undefined | null) {
  try {
    if (token) sessionStorage.setItem(ADMIN_TOKEN_KEY, token);
    else sessionStorage.removeItem(ADMIN_TOKEN_KEY);
  } catch {
    // Ignore storage errors
  }
}

export function getAdminToken(): string {
  return readSession(ADMIN_TOKEN_KEY);
}

export function saveUserToken(token: string | undefined | null) {
  try {
    if (token) localStorage.setItem(USER_TOKEN_KEY, token);
    else localStorage.removeItem(USER_TOKEN_KEY);
  } catch {
    // Ignore storage errors
  }
}

export function getUserToken(): string {
  return readLocal(USER_TOKEN_KEY);
}

export function clearAuthTokens() {
  saveAdminToken(null);
  saveUserToken(null);
}

/** 관리자 토큰이 있으면 우선 사용하고, 없으면 회원 토큰을 사용한다. */
export function getAuthToken(): string {
  return getAdminToken() || getUserToken();
}

/** Authorization 헤더를 포함한 요청 헤더를 만든다. */
export function authHeaders(extra?: Record<string, string>): Record<string, string> {
  const headers: Record<string, string> = { ...(extra || {}) };
  const token = getAuthToken();
  if (token) headers.Authorization = `Bearer ${token}`;
  return headers;
}

/** 관리자 권한이 필요한 요청용 헤더. 토큰이 없으면 Authorization 없이 보내 서버가 거부하게 한다. */
export function adminAuthHeaders(extra?: Record<string, string>): Record<string, string> {
  const headers: Record<string, string> = { ...(extra || {}) };
  const token = getAdminToken();
  if (token) headers.Authorization = `Bearer ${token}`;
  return headers;
}
