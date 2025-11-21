import { useEffect } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import AuthPage from './pages/AuthPage.jsx';
import ChatPage from './pages/ChatPage.jsx';
import ProtectedRoute from './components/common/ProtectedRoute.jsx';
import AppLayout from './layouts/AppLayout.jsx';
import { useAuthStore } from './store/authStore.js';

export default function App() {
  const token = useAuthStore((state) => state.token);
  const user = useAuthStore((state) => state.user);

  useEffect(() => {
    if (token && !user) {
      useAuthStore.getState().fetchCurrentUser();
    }
  }, [token, user]);

  return (
    <Routes>
      <Route path="/auth" element={<AuthPage />} />
      <Route element={<ProtectedRoute />}>
        <Route element={<AppLayout />}>
          <Route path="/app/chat" element={<ChatPage />} />
        </Route>
      </Route>
      <Route path="*" element={<Navigate to={token ? '/app/chat' : '/auth'} replace />} />
    </Routes>
  );
}
