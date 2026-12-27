import axios from 'axios';

const api = axios.create({ baseURL: 'http://127.0.0.1:8000/api' });
const PUBLIC = ['/login', '/register', '/forgot-password', '/reset-password'];

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token && !PUBLIC.includes(config.url)) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && !PUBLIC.includes(error.config.url)) {
      localStorage.removeItem('token');
      window.location.assign('/');
    }
    return Promise.reject(error);
  }
);

export const errorMessage = (e) =>
  e.response?.data?.error || e.response?.data?.message || 'Impossible de contacter le serveur.';

export default api;