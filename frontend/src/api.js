import axios from 'axios';

export const api = axios.create({
  baseURL: '/api',
});

const TOKEN_KEY = 'token';
const USER_KEY = 'sellnow-user';

api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Token expirado ou inválido: limpa a sessão para o usuário entrar de novo.
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const isAuthCall = error.config?.url?.startsWith('/auth');
    if (error.response?.status === 401 && !isAuthCall && localStorage.getItem(TOKEN_KEY)) {
      clearToken();
    }
    return Promise.reject(error);
  },
);

export const errorMessage = (err, fallback) => err?.response?.data?.error || fallback;

export const getToken = () => localStorage.getItem(TOKEN_KEY);

export const getUser = () => {
  try {
    return JSON.parse(localStorage.getItem(USER_KEY)) || null;
  } catch {
    return null;
  }
};

export const saveSession = ({ token, username, roles }) => {
  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem(USER_KEY, JSON.stringify({ username, roles: roles || [] }));
  window.dispatchEvent(new Event('sellnow-auth'));
};

export const clearToken = () => {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
  window.dispatchEvent(new Event('sellnow-auth'));
};
