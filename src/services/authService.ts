import type { LoginAttempt, Rol, SessionUser, Usuario } from '../types/auth';
import { apiFetch, SESSION_KEY, TOKEN_KEY } from './api';

const ATTEMPTS_KEY = 'gabo_login_attempts';

export const MAX_ATTEMPTS = 3;
export const LOCK_DURATION_MS = 5 * 60 * 1000; // 5 minutos

export interface LoginResult {
  ok: boolean;
  error?: string;
  usuario?: SessionUser;
}

interface BackendLoginResponse {
  access_token: string;
  user: SessionUser;
}

export async function login(
  username: string,
  password: string,
): Promise<LoginResult> {
  const cleanUser = username.trim();
  const lock = getLockStatus(cleanUser);
  if (lock.locked) {
    return {
      ok: false,
      error: `Cuenta bloqueada. Reintenta en ${lock.remainingSeconds}s`,
    };
  }

  try {
    const res = await apiFetch<BackendLoginResponse>('/auth/login', {
      method: 'POST',
      auth: false,
      body: JSON.stringify({ username: cleanUser, password }),
    });

    clearAttempts(cleanUser);
    localStorage.setItem(TOKEN_KEY, res.access_token);
    localStorage.setItem(SESSION_KEY, JSON.stringify(res.user));

    return { ok: true, usuario: res.user };
  } catch (err: unknown) {
    registerFailedAttempt(cleanUser);
    const apiMessage =
      err instanceof Error ? err.message : 'Error de autenticación';
    return {
      ok: false,
      error: buildAttemptError(cleanUser, apiMessage),
    };
  }
}

export function requestPasswordReset(
  correo: string,
): Promise<{ message: string }> {
  return apiFetch<{ message: string }>('/auth/forgot-password', {
    method: 'POST',
    auth: false,
    body: JSON.stringify({ correo }),
  });
}

export function confirmPasswordReset(
  token: string,
  newPassword: string,
): Promise<{ message: string }> {
  return apiFetch<{ message: string }>('/auth/reset-password', {
    method: 'POST',
    auth: false,
    body: JSON.stringify({ token, newPassword }),
  });
}

function buildAttemptError(username: string, fallback: string): string {
  const status = getLockStatus(username);
  if (status.locked) {
    return `Usuario bloqueado por ${MAX_ATTEMPTS} intentos fallidos. Reintenta en ${status.remainingSeconds}s`;
  }
  const a = getAttempts(username).attempts;
  const remaining = Math.max(0, MAX_ATTEMPTS - a);
  return `${fallback}. Intentos restantes: ${remaining}`;
}

export function logout(): void {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(SESSION_KEY);
}

export function getSession(): SessionUser | null {
  const raw = localStorage.getItem(SESSION_KEY);
  const token = localStorage.getItem(TOKEN_KEY);
  if (!raw || !token) return null;
  try {
    return JSON.parse(raw) as SessionUser;
  } catch {
    return null;
  }
}

// ── Gestión de usuarios en backend (/api/users) ──────────────
export function fetchUsers(): Promise<Usuario[]> {
  return apiFetch<Usuario[]>('/users');
}

export interface CreateUserPayload {
  nombre: string;
  ap_pat: string;
  ap_mat: string;
  ci: string;
  username: string;
  correo: string;
  password: string;
  rol: Rol;
}

export type UpdateUserPayload = Partial<CreateUserPayload>;

export function createUser(data: CreateUserPayload): Promise<Usuario> {
  return apiFetch<Usuario>('/users', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

export function updateUser(
  id: number,
  data: UpdateUserPayload,
): Promise<Usuario> {
  return apiFetch<Usuario>(`/users/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(data),
  });
}

export function deleteUser(id: number): Promise<{ message: string }> {
  return apiFetch<{ message: string }>(`/users/${id}`, {
    method: 'DELETE',
  });
}

// ── Intentos / bloqueo local ─────────────────────────────────
export function getAttempts(username: string): LoginAttempt {
  const all: Record<string, LoginAttempt> = JSON.parse(
    localStorage.getItem(ATTEMPTS_KEY) || '{}',
  );
  const entry = all[username];
  if (!entry) return { username, attempts: 0, lockedUntil: null };
  if (entry.lockedUntil && Date.now() > entry.lockedUntil) {
    delete all[username];
    localStorage.setItem(ATTEMPTS_KEY, JSON.stringify(all));
    return { username, attempts: 0, lockedUntil: null };
  }
  return entry;
}

export function getLockStatus(username: string): {
  locked: boolean;
  remainingSeconds: number;
} {
  const entry = getAttempts(username);
  if (entry.lockedUntil && Date.now() < entry.lockedUntil) {
    return {
      locked: true,
      remainingSeconds: Math.ceil((entry.lockedUntil - Date.now()) / 1000),
    };
  }
  return { locked: false, remainingSeconds: 0 };
}

function registerFailedAttempt(username: string): void {
  const all: Record<string, LoginAttempt> = JSON.parse(
    localStorage.getItem(ATTEMPTS_KEY) || '{}',
  );
  const entry: LoginAttempt = all[username] || {
    username,
    attempts: 0,
    lockedUntil: null,
  };
  entry.attempts += 1;
  if (entry.attempts >= MAX_ATTEMPTS) {
    entry.lockedUntil = Date.now() + LOCK_DURATION_MS;
  }
  all[username] = entry;
  localStorage.setItem(ATTEMPTS_KEY, JSON.stringify(all));
}

function clearAttempts(username: string): void {
  const all: Record<string, LoginAttempt> = JSON.parse(
    localStorage.getItem(ATTEMPTS_KEY) || '{}',
  );
  delete all[username];
  localStorage.setItem(ATTEMPTS_KEY, JSON.stringify(all));
}