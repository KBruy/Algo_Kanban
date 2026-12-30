// Token logowania trzymamy w localStorage, żeby sesja przetrwała odświeżenie
const KEY = 'algo-kanban-token';

export function getToken() {
  return localStorage.getItem(KEY);
}

export function setToken(token) {
  localStorage.setItem(KEY, token);
}

export function clearToken() {
  localStorage.removeItem(KEY);
}
