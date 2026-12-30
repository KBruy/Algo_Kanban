import { Navigate, Route, Routes } from 'react-router';

import { RequireSession } from '@/features/auth/RequireSession';
import { DevUiPage } from '@/pages/dev-ui/DevUiPage';
import { LoginPage } from '@/pages/login/LoginPage';

export function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      {/* katalog komponentów, działa bez backendu */}
      <Route path="/dev/ui" element={<DevUiPage />} />
      <Route element={<RequireSession />}>
        {/* do czasu, aż powstanie tablica */}
        <Route path="*" element={<Navigate to="/dev/ui" replace />} />
      </Route>
    </Routes>
  );
}
