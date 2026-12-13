import axios from 'axios';

// Same-origin by default (Vite proxies /api to the backend), so the session cookie just works.
const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api/v1',
  timeout: 20000,
  withCredentials: true,
});

let sessionExpiredHandler = null;

export function registerSessionExpiredHandler(fn) {
  sessionExpiredHandler = fn;
}

export function normalizeApiError(error) {
  if (error?.code === 'ECONNABORTED') {
    return { status: 408, code: 'TIMEOUT', message: 'Request timed out. Please try again.' };
  }
  if (error?.response) {
    const { status, data } = error.response;
    return {
      status,
      code: data?.code || `HTTP_${status}`,
      message: data?.message || 'Server error occurred. Please try again later.',
      details: data?.details || null,
    };
  }
  return { status: 0, code: 'NETWORK_ERROR', message: 'Cannot reach the SmartAutos server. Check that the backend is running.' };
}

apiClient.interceptors.response.use(
  (response) => response.data,
  (error) => {
    const normalized = normalizeApiError(error);
    if (normalized.code === 'SESSION_EXPIRED') sessionExpiredHandler?.();
    return Promise.reject(normalized);
  }
);

export default apiClient;
