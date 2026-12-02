import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.PROD ? '/api' : import.meta.env.VITE_API_URL || '/api',
  withCredentials: true,
  headers: { 'Content-Type': 'application/json' },
});

export function getErrorMessage(error, fallback = 'Something went wrong. Please try again.') {
  if (error.response?.data?.message) return error.response.data.message;
  if (error.response?.status >= 500) return 'The server is temporarily unavailable. Please try again.';
  if (error.code === 'ERR_NETWORK') return 'Could not connect to the portfolio server.';
  return error.message || fallback;
}

export default api;
