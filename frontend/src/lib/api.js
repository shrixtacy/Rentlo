import axios from 'axios';

const api = axios.create({
  baseURL:
    import.meta.env.VITE_API_URL ||
    (import.meta.env.PROD
      ? 'https://rentlo-backend-omega.vercel.app/api'
      : 'http://localhost:5000/api'),
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('rentlo_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (error) => {
    const reqUrl = error.config?.url || '';
    if (error.response?.status === 401 && !reqUrl.includes('/auth/')) {
      localStorage.removeItem('rentlo_token');
      localStorage.removeItem('rentlo_user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export default api;
