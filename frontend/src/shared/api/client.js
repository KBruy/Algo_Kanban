import { ApiError, readDetail } from '@/shared/api/ApiError';
import { getToken } from '@/shared/api/token';

// Zapytanie do backendu przez proxy /api. body idzie jako JSON,
// form jako formularz (tak chce /auth/login), file jako wysyłany plik.
// 204 zwraca null
export async function request(path, { method = 'GET', body, form, file } = {}) {
  const headers = {};
  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;

  let payload;
  if (form) {
    payload = new URLSearchParams(form);
  } else if (file) {
    payload = new FormData();
    payload.append('file', file);
  } else if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
    payload = JSON.stringify(body);
  }

  const response = await fetch(`/api${path}`, {
    method,
    headers,
    body: payload,
  });
  if (response.status === 204) return null;

  const data = await response.json().catch(() => null);
  if (!response.ok) {
    throw new ApiError(response.status, readDetail(data, response.status));
  }
  return data;
}
