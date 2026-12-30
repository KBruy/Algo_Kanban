import { useContext } from 'react';

import { SessionContext } from '@/features/auth/SessionContext';

export function useSession() {
  return useContext(SessionContext);
}
