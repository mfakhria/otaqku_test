export const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000';

export function token() {
  if (typeof window === 'undefined') return '';
  return localStorage.getItem('token') ?? '';
}

export async function api<T>(path: string, options: RequestInit = {}): Promise<T> {
  const headers = new Headers(options.headers);
  headers.set('Content-Type', 'application/json');
  const auth = token();
  if (auth) headers.set('Authorization', `Bearer ${auth}`);
  const response = await fetch(`${API_URL}/api${path}`, { ...options, headers, cache: 'no-store' });
  if (!response.ok) throw new Error(await response.text());
  return response.json();
}
