import { request } from '@/shared/api/client';
import { clearToken, setToken } from '@/shared/api/token';

// /auth/login chce formularza z polami username i password (OAuth2)
export async function logIn(email, password) {
  const { access_token } = await request('/auth/login', {
    method: 'POST',
    form: { username: email, password },
  });
  setToken(access_token);
}

// /auth/me nie ma imienia ani avatara, więc dobieramy je z profilu
async function fetchSessionUser() {
  const me = await request('/auth/me');
  const profile = await request(`/users/${me.id}/profile`);
  return {
    ...me,
    first_name: profile.first_name,
    last_name: profile.last_name,
    avatar_path: profile.avatar_path,
  };
}

// Stan sesji z zapisanego tokenu; nieważny albo wygasły token kończy sesję
export async function loadSession() {
  try {
    return { status: 'user', user: await fetchSessionUser() };
  } catch (error) {
    if (error.status === 401) clearToken();
    return { status: 'guest', user: null };
  }
}

// Backend wymaga obecnego hasła także przy pierwszej zmianie (po haśle od admina)
export function changePassword(oldPassword, newPassword) {
  return request('/auth/change-password', {
    method: 'POST',
    body: { old_password: oldPassword, new_password: newPassword },
  });
}
