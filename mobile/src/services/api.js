import axios from 'axios';
import * as SecureStore from 'expo-secure-store';
import { API_URL } from '../constants/config';

const api = axios.create({ baseURL: API_URL });

// Attach JWT on every request
api.interceptors.request.use(async (config) => {
  const token = await SecureStore.getItemAsync('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Auth
export const authAPI = {
  register: (data) => api.post('/api/auth/register', data),
  login: (data) => api.post('/api/auth/login', data),
  me: () => api.get('/api/auth/me'),
};

// Users
export const usersAPI = {
  search: (q) => api.get(`/api/users/search?q=${q}`),
  getUser: (id) => api.get(`/api/users/${id}`),
  updateMe: (data) => api.patch('/api/users/me', data),
};

// Subscriptions
export const subscriptionsAPI = {
  checkout: (plan) => api.post('/api/subscriptions/checkout', { plan }),
  portal: () => api.post('/api/subscriptions/portal'),
  cancel: () => api.delete('/api/subscriptions'),
};

// Calls
export const callsAPI = {
  initiate: (receiverId, callType) =>
    api.post('/api/calls/initiate', { receiverId, callType }),
  updateStatus: (callId, status) =>
    api.patch(`/api/calls/${callId}/status`, { status }),
  history: () => api.get('/api/calls/history'),
};

export default api;
