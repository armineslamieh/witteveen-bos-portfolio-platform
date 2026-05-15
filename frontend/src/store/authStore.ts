/**
 * Auth Store (Zustand)
 * Manages user authentication state globally
 */

import { create } from 'zustand';
import type { AuthUser, UserRole } from '../types/approval';

interface AuthStore {
  user: AuthUser | null;
  token: string | null;
  setUser: (user: AuthUser) => void;
  setToken: (token: string) => void;
  logout: () => void;
  isAuthenticated: () => boolean;
  hasRole: (role: UserRole) => boolean;
}

export const useAuthStore = create<AuthStore>((set, get) => ({
  user: null,
  token: localStorage.getItem('token'),

  setUser: (user: AuthUser) => {
    set({ user });
    localStorage.setItem('token', user.token);
    localStorage.setItem('user', JSON.stringify(user));
  },

  setToken: (token: string) => {
    set({ token });
    localStorage.setItem('token', token);
  },

  logout: () => {
    set({ user: null, token: null });
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  },

  isAuthenticated: () => {
    const { token } = get();
    return !!token;
  },

  hasRole: (role: UserRole) => {
    const { user } = get();
    return user?.role === role;
  },
}));
