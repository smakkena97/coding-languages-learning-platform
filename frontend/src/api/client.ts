const API_BASE = import.meta.env.VITE_API_BASE_URL ?? (import.meta.env.DEV ? 'http://localhost:4000' : '');

export const apiClient = async <T>(
  path: string,
  init: RequestInit = {},
  token?: string
): Promise<T> => {
  if (!API_BASE) {
    throw new Error('Frontend is missing VITE_API_BASE_URL in production environment.');
  }

  const res = await fetch(`${API_BASE}${path}`, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(init.headers ?? {})
    }
  });

  if (!res.ok) {
    throw new Error(await res.text());
  }

  return res.json() as Promise<T>;
};
