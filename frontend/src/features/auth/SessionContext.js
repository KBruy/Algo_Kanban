import { createContext } from 'react';

// { status: 'loading' | 'guest' | 'user', user, logIn, logOut, reload }
export const SessionContext = createContext(null);
