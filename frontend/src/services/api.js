import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

/** Normalized error message from API (includes Joi **details** when present). */
export function getErrorMessage(error) {
  const d = error.response?.data;

  if (d?.details && Array.isArray(d.details) && d.details.length > 0) {
    const lines = d.details.map((item) => {
      const label = item.field && item.field !== 'root' ? `${item.field}: ` : '';
      return `${label}${item.message}`;
    });
    const prefix =
      d.message && d.message !== 'Validation failed' ? `${d.message}. ` : 'Validation failed. ';
    return `${prefix}${lines.join(' ')}`.trim();
  }

  if (d?.message) return d.message;
  if (typeof d === 'string') return d;
  return error.message || 'Request failed';
}

export default api;
