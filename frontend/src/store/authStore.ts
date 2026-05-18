/**
 * Auth Store (Zustand)
 * Manages user authentication state globally
 */

import { create } from 'zustand';
import type { AuthUser, UserRole } from '../types/approval';

const parseStoredUser = (): AuthUser | null => {
  const raw = localStorage.getItem('user');
  if (!raw) {
    return null;
  }

  try {
    return JSON.parse(raw) as AuthUser;
  } catch {
    localStorage.removeItem('user');
    return null;
  }
};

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
  user: parseStoredUser(),
  token: localStorage.getItem('token'),

  setUser: (user: AuthUser) => {
    set({ user, token: user.token });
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
    const { token, user } = get();
    return !!token && !!user;
  },

  hasRole: (role: UserRole) => {
    const { user } = get();
    return user?.role === role;
  },
}));
