import { Navigate, Route, Routes } from 'react-router';

import { RequireSession } from '@/features/auth/RequireSession';
import { BoardPage } from '@/pages/board/BoardPage';
import { DevUiPage } from '@/pages/dev-ui/DevUiPage';
import { LoginPage } from '@/pages/login/LoginPage';

export function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      {/* katalog komponentów, działa bez backendu */}
      <Route path="/dev/ui" element={<DevUiPage />} />
      <Route element={<RequireSession />}>
        <Route path="/" element={<BoardPage />} />
        {/* nieznany adres wraca na tablicę */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}
