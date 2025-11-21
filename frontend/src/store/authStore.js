import { create } from 'zustand';
import api from '../lib/api.js';

export const useAuthStore = create((set, get) => ({
  token: localStorage.getItem('token'),
  user: null,
  isLoading: false,
  async login(credentials) {
    set({ isLoading: true });
    try {
      const { data } = await api.post('/auth/login', credentials);
      localStorage.setItem('token', data.token);
      set({ token: data.token, user: data.user, isLoading: false });
    } catch (error) {
      set({ isLoading: false });
      throw error;
    }
  },
  async register(payload) {
    set({ isLoading: true });
    try {
      const { data } = await api.post('/auth/register', payload);
      localStorage.setItem('token', data.token);
      set({ token: data.token, user: data.user, isLoading: false });
    } catch (error) {
      set({ isLoading: false });
      throw error;
    }
  },
  async fetchCurrentUser() {
    const { token } = get();
    if (!token) return;
    set({ isLoading: true });
    try {
      const { data } = await api.get('/auth/me');
      set({ user: data.user, isLoading: false });
    } catch (error) {
      console.warn('Failed to refresh session', error);
      set({ isLoading: false });
      get().logout();
    }
  },
  logout() {
    localStorage.removeItem('token');
    set({ token: null, user: null });
  },
}));
