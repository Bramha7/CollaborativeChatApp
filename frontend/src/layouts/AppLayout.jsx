import { Outlet, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/authStore.js';

export default function AppLayout() {
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate('/auth');
  }

  return (
    <div className="flex min-h-screen flex-col bg-slate-950 text-slate-100">
      <header className="flex items-center justify-between border-b border-slate-800 bg-slate-900/80 px-10 py-4">
        <div>
          <h1 className="text-xl font-semibold text-white">Collaborative AI Chat</h1>
          <p className="text-sm text-slate-400">Intelligent teamwork in real time</p>
        </div>
        <div className="flex items-center gap-4">
          <span className="text-sm text-slate-400">{user?.fullName}</span>
          <button
            onClick={handleLogout}
            className="rounded-lg border border-slate-700 px-4 py-2 text-sm text-slate-200 hover:border-brand-500 hover:text-white"
          >
            Logout
          </button>
        </div>
      </header>
      <main className="flex flex-1 overflow-hidden">
        <Outlet />
      </main>
    </div>
  );
}
