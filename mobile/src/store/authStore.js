import { create } from 'zustand';
import * as SecureStore from 'expo-secure-store';
import { authAPI } from '../services/api';

export const useAuthStore = create((set) => ({
  user: null,
  token: null,
  isLoading: true,

  init: async () => {
    const token = await SecureStore.getItemAsync('token');
    if (token) {
      try {
        const { data } = await authAPI.me();
        set({ user: data, token, isLoading: false });
      } catch {
        await SecureStore.deleteItemAsync('token');
        set({ isLoading: false });
      }
    } else {
      set({ isLoading: false });
    }
  },

  login: async (email, password) => {
    const { data } = await authAPI.login({ email, password });
    await SecureStore.setItemAsync('token', data.token);
    set({ user: data.user, token: data.token });
  },

  register: async (email, username, password) => {
    const { data } = await authAPI.register({ email, username, password });
    await SecureStore.setItemAsync('token', data.token);
    set({ user: data.user, token: data.token });
  },

  logout: async () => {
    await SecureStore.deleteItemAsync('token');
    set({ user: null, token: null });
  },

  updateUser: (updates) =>
    set((state) => ({ user: { ...state.user, ...updates } })),
}));
