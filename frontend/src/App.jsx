import { Navigate, Route, Routes } from 'react-router';

import { DevUiPage } from '@/pages/dev-ui/DevUiPage';
import { LoginPage } from '@/pages/login/LoginPage';

export function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/dev/ui" element={<DevUiPage />} />
      {/* do czasu, aż powstanie tablica */}
      <Route path="*" element={<Navigate to="/dev/ui" replace />} />
    </Routes>
  );
}
