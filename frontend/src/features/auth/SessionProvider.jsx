import { useEffect, useState } from 'react';

import { loadSession, logIn } from '@/features/auth/sessionApi';
import { SessionContext } from '@/features/auth/SessionContext';
import { clearToken, getToken } from '@/shared/api/token';

const GUEST = { status: 'guest', user: null };

// Trzyma zalogowanego użytkownika; przy starcie sprawdza zapisany token
export function SessionProvider({ children }) {
  const [state, setState] = useState(() =>
    getToken() ? { status: 'loading', user: null } : GUEST,
  );

  useEffect(() => {
    if (getToken()) loadSession().then(setState);
  }, []);

  // np. po zmianie hasła, żeby zniknęło must_change_password
  async function reload() {
    setState(await loadSession());
  }

  // błąd logowania (np. „Zły e-mail lub hasło”) leci dalej do formularza
  async function handleLogIn(email, password) {
    await logIn(email, password);
    await reload();
  }

  function handleLogOut() {
    clearToken();
    setState(GUEST);
  }

  return (
    <SessionContext.Provider
      value={{ ...state, logIn: handleLogIn, logOut: handleLogOut, reload }}
    >
      {children}
    </SessionContext.Provider>
  );
}
