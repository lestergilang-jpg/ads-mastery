import axios from 'axios';

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api',
  withCredentials: true,  // Penting! Agar cookie dikirim
  headers: {
    'Content-Type': 'application/json',
  },
});

// Response interceptor untuk handle error global
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Hanya redirect jika sedang di halaman yang membutuhkan auth (dashboard/admin)
      if (typeof window !== 'undefined') {
        const protectedRoutes = ['/dashboard', '/admin'];
        const currentPath = window.location.pathname;
        if (protectedRoutes.some(route => currentPath.startsWith(route))) {
          window.location.href = '/login';
        }
      }
    }
    return Promise.reject(error);
  }
);

export default api;
