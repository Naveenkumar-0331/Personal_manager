import axios from 'axios';
import { API_URL } from '../constants/config';
import { storage } from '../utils/secureStore';

export const apiClient = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 15000,
});

// Request Interceptor: Attach JWT Token automatically
apiClient.interceptors.request.use(
  async (config) => {
    const token = await storage.getToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response Interceptor: Handle 401 Unauthorized & Session Expiration
apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401) {
      await storage.clearAll();
      // Emit auth failure if needed
    }
    const message = error.response?.data?.message || error.response?.data?.error || error.message || 'Network error occurred';
    return Promise.reject(new Error(message));
  }
);
