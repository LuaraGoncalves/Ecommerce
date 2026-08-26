import axios from 'axios';

export const api = axios.create({
  baseURL: '/api',
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const getToken = () => localStorage.getItem('token');

export const saveToken = (token) => {
  localStorage.setItem('token', token);
  window.dispatchEvent(new Event('sellnow-auth'));
};

export const clearToken = () => {
  localStorage.removeItem('token');
  window.dispatchEvent(new Event('sellnow-auth'));
};
