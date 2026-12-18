const TOKEN_KEY = 'algo_kanban_token';

export const getToken = () => localStorage.getItem(TOKEN_KEY);
export const setToken = (token) => localStorage.setItem(TOKEN_KEY, token);
export const clearToken = () => localStorage.removeItem(TOKEN_KEY);

export class ApiError extends Error {
  constructor(status, message) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

// FastAPI zwraca detail jako tekst, a przy błędach walidacji (422) jako listę
function errorMessage(data) {
  if (typeof data?.detail === 'string') return data.detail;
  if (Array.isArray(data?.detail)) {
    return data.detail
      .map((e) => e.msg.replace(/^Value error, /, ''))
      .join('; ');
  }
  return 'Serwer nie odpowiada, spróbuj ponownie';
}

/**
 * Zapytanie do backendu, np. api('/cards/1') albo
 * api('/cards/1/move', { method: 'POST', body: { ... } }).
 * Zwykły obiekt idzie jako JSON; FormData (pliki) i URLSearchParams (logowanie) bez zmian.
 */
export async function api(path, { method = 'GET', body } = {}) {
  const headers = {};
  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;

  const isRaw = body instanceof FormData || body instanceof URLSearchParams;
  if (body !== undefined && !isRaw) {
    headers['Content-Type'] = 'application/json';
    body = JSON.stringify(body);
  }

  let response;
  try {
    response = await fetch(`/api${path}`, { method, headers, body });
  } catch {
    throw new ApiError(0, errorMessage());
  }

  if (response.status === 204) return null;
  const data = await response.json().catch(() => null);
  if (response.ok) return data;

  // token wygasł albo konto dezaktywowano: wracamy do logowania
  if (response.status === 401 && token) {
    clearToken();
    window.location.assign('/login');
  }
  throw new ApiError(response.status, errorMessage(data));
}
