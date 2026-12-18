const API_BASE_URL =
  import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

const BACKEND_ORIGIN = API_BASE_URL.replace(/\/api\/?$/, '');

export const TOKEN_KEY = 'gabo_access_token';
export const SESSION_KEY = 'gabo_session';

export function getToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

/** Convierte rutas relativas de BD (/uploads/products/...) en URL completa del backend */
export function resolveImageUrl(imgUrl?: string | null): string {
  if (!imgUrl) return '';
  if (imgUrl.startsWith('http://') || imgUrl.startsWith('https://')) {
    return imgUrl;
  }
  const normalized = imgUrl.startsWith('/') ? imgUrl : `/${imgUrl}`;
  return `${BACKEND_ORIGIN}${normalized}`;
}

interface ApiFetchOptions extends RequestInit {
  auth?: boolean;
}

export async function apiFetch<T>(
  endpoint: string,
  options: ApiFetchOptions = {},
): Promise<T> {
  const { auth = true, headers, ...rest } = options;

  const finalHeaders: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(headers as Record<string, string>),
  };

  if (auth) {
    const token = getToken();
    if (token) {
      finalHeaders['Authorization'] = `Bearer ${token}`;
    }
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...rest,
    headers: finalHeaders,
  });

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    if (response.status === 401 && endpoint !== '/auth/login') {
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem(SESSION_KEY);
      window.dispatchEvent(new Event('gabo:unauthorized'));
    }

    const rawMsg = data?.message;
    const message = Array.isArray(rawMsg)
      ? rawMsg.join(', ')
      : rawMsg || `Error HTTP ${response.status}`;

    throw new Error(message);
  }

  return data as T;
}

export async function apiUpload<T>(
  endpoint: string,
  file: File,
): Promise<T> {
  const formData = new FormData();
  formData.append('file', file);

  const token = getToken();
  const headers: Record<string, string> = {};
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    method: 'POST',
    headers,
    body: formData,
  });

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    const rawMsg = data?.message;
    const message = Array.isArray(rawMsg)
      ? rawMsg.join(', ')
      : rawMsg || `Error al subir archivo (${response.status})`;
    throw new Error(message);
  }

  return data as T;
}