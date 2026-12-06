import axios from 'axios';

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  withCredentials: true,
  timeout: 30000,
});

let unauthorizedHandler = null;
/** AuthContext registers a handler so it can clear state before redirecting. */
export const setUnauthorizedHandler = (fn) => {
  unauthorizedHandler = fn;
};

const SKIP = ['/admin/auth/login', '/admin/auth/me', '/admin/auth/logout'];

api.interceptors.response.use(
  (res) => res,
  (error) => {
    const url = error.config?.url ?? '';
    if (
      error.response?.status === 401 &&
      url.startsWith('/admin') &&
      !SKIP.some((p) => url.startsWith(p))
    ) {
      if (unauthorizedHandler) unauthorizedHandler();
      else if (!window.location.pathname.startsWith('/admin/login')) {
        window.location.assign('/admin/login');
      }
    }
    return Promise.reject(error);
  },
);
