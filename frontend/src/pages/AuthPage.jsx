import { useEffect, useState } from 'react';
import { useAuthStore } from '../store/authStore.js';
import { useNavigate } from 'react-router-dom';

const initialRegisterState = {
  fullName: '',
  email: '',
  password: '',
  organizationName: '',
};

const initialLoginState = {
  email: '',
  password: '',
};

export default function AuthPage() {
  const [mode, setMode] = useState('login');
  const [loginState, setLoginState] = useState(initialLoginState);
  const [registerState, setRegisterState] = useState(initialRegisterState);
  const [error, setError] = useState('');
  const { login, register, isLoading, token } = useAuthStore();
  const navigate = useNavigate();

  useEffect(() => {
    if (token) {
      navigate('/app/chat');
    }
  }, [token, navigate]);

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');

    try {
      if (mode === 'login') {
        await login(loginState);
      } else {
        await register(registerState);
      }
    } catch (err) {
      setError(err.response?.data?.message ?? 'Something went wrong');
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-slate-900 via-slate-950 to-black p-6">
      <div className="w-full max-w-lg rounded-3xl border border-slate-800 bg-slate-900/80 p-10 shadow-2xl backdrop-blur">
        <h1 className="text-3xl font-semibold text-white">
          Collaborative AI Chat
        </h1>
        <p className="mt-2 text-sm text-slate-400">
          {mode === 'login'
            ? 'Welcome back! Sign in to continue the conversation.'
            : 'Create an account to build collaborative spaces with AI superpowers.'}
        </p>

        <form onSubmit={handleSubmit} className="mt-8 space-y-6">
          {mode === 'register' && (
            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <label className="text-sm text-slate-300">Full Name</label>
                <input
                  className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-800/60 px-3 py-2 text-slate-100 focus:border-brand-500 focus:outline-none"
                  value={registerState.fullName}
                  onChange={(event) =>
                    setRegisterState((prev) => ({ ...prev, fullName: event.target.value }))
                  }
                  required
                />
              </div>
              <div>
                <label className="text-sm text-slate-300">Organization Name</label>
                <input
                  className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-800/60 px-3 py-2 text-slate-100 focus:border-brand-500 focus:outline-none"
                  value={registerState.organizationName}
                  onChange={(event) =>
                    setRegisterState((prev) => ({ ...prev, organizationName: event.target.value }))
                  }
                  placeholder="Optional"
                />
              </div>
            </div>
          )}

          <div>
            <label className="text-sm text-slate-300">Email</label>
            <input
              className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-800/60 px-3 py-2 text-slate-100 focus:border-brand-500 focus:outline-none"
              type="email"
              value={mode === 'login' ? loginState.email : registerState.email}
              onChange={(event) =>
                mode === 'login'
                  ? setLoginState((prev) => ({ ...prev, email: event.target.value }))
                  : setRegisterState((prev) => ({ ...prev, email: event.target.value }))
              }
              required
            />
          </div>

          <div>
            <label className="text-sm text-slate-300">Password</label>
            <input
              className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-800/60 px-3 py-2 text-slate-100 focus:border-brand-500 focus:outline-none"
              type="password"
              value={mode === 'login' ? loginState.password : registerState.password}
              onChange={(event) =>
                mode === 'login'
                  ? setLoginState((prev) => ({ ...prev, password: event.target.value }))
                  : setRegisterState((prev) => ({ ...prev, password: event.target.value }))
              }
              required
            />
          </div>

          {error && <p className="rounded-lg bg-red-500/10 p-3 text-sm text-red-300">{error}</p>}

          <button
            type="submit"
            disabled={isLoading}
            className="w-full rounded-xl bg-brand-500 py-3 text-white shadow-lg shadow-brand-500/20 transition hover:bg-brand-600 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isLoading ? 'Please wait…' : mode === 'login' ? 'Sign In' : 'Create Account'}
          </button>
        </form>

        <p className="mt-8 text-center text-sm text-slate-400">
          {mode === 'login' ? (
            <>
              New here?{' '}
              <button className="text-brand-400" onClick={() => setMode('register')}>
                Create an account
              </button>
            </>
          ) : (
            <>
              Already have an account?{' '}
              <button className="text-brand-400" onClick={() => setMode('login')}>
                Sign in instead
              </button>
            </>
          )}
        </p>
      </div>
    </div>
  );
}
