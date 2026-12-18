import { api, clearToken, setToken } from './client';

export async function login(email, password) {
  clearToken(); // stary token nie może wpłynąć na odpowiedź 401 z logowania
  const data = await api('/auth/login', {
    method: 'POST',
    body: new URLSearchParams({ username: email, password }),
  });
  setToken(data.access_token);
}

export const getMe = () => api('/auth/me');
