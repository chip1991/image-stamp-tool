import axios, { AxiosError, InternalAxiosRequestConfig } from 'axios';
import { toast } from 'sonner';

export const apiClient = axios.create({
  baseURL: '/api',
});

apiClient.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  const storedToken = localStorage.getItem('trae_admin_token');
  if (storedToken) {
    if (config.headers && typeof config.headers.set === 'function') {
      config.headers.set('Authorization', `Bearer ${storedToken}`);
    } else {
      config.headers = config.headers || {};
      config.headers.Authorization = `Bearer ${storedToken}`;
    }
  }
  return config;
});

apiClient.interceptors.response.use(
  (response) => {
    return response.data;
  },
  (error: AxiosError) => {
    const status = error.response?.status;
    const data = error.response?.data as any;
    const message = data?.message || error.message || 'Something went wrong';

    if (status === 401) {
      toast.error('Session expired. Please login again.');
      localStorage.removeItem('trae_admin_user');
      window.location.href = '/login';
    } else if (status === 403) {
      toast.error('You do not have permission to perform this action.');
    } else {
      toast.error(message);
    }

    return Promise.reject(error);
  }
);
