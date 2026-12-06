import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api/v1';
const API_TIMEOUT = Number(import.meta.env.VITE_API_TIMEOUT) || 15000;

let inMemoryAccessToken = null;
let unauthorizedHandler = null;
let refreshPromise = null;
const tokenChangeListeners = new Set();

export function registerTokenListener(listener) {
  tokenChangeListeners.add(listener);
  return () => {
    tokenChangeListeners.delete(listener);
  };
}

function notifyTokenListeners(token) {
  tokenChangeListeners.forEach((listener) => {
    try {
      listener(token);
    } catch {
      // Ignore listener errors
    }
  });
}

export function setAccessToken(token) {
  inMemoryAccessToken = token || null;
  notifyTokenListeners(inMemoryAccessToken);
}

export function getAccessToken() {
  return inMemoryAccessToken;
}

export function clearAccessToken() {
  inMemoryAccessToken = null;
  notifyTokenListeners(null);
}

export function registerUnauthorizedHandler(handler) {
  unauthorizedHandler = handler;
}

/**
 * Extracts a clean, user-safe message from Axios or backend API error responses.
 */
export function getApiErrorMessage(error, fallback = 'Something went wrong. Please try again.') {
  if (!error) return fallback;
  if (error.code === 'ECONNABORTED') {
    return 'Request timed out. Please check your connection and try again.';
  }
  if (!error.response) {
    return 'Unable to reach the server. Please verify the backend API is running.';
  }

  const data = error.response.data;
  if (data?.errors?.length > 0) {
    return data.errors.map((e) => e.message).join(' ');
  }
  if (data?.message) {
    return data.message;
  }
  if (error.response.status === 403) {
    return 'You do not have permission to perform this action.';
  }
  return fallback;
}

/**
 * Centralized Axios instance configured via environment variables,
 * HttpOnly cookie credentials, in-memory Bearer token attachment,
 * single-flight 401 refresh handling, and normalized error messages.
 */
const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: API_TIMEOUT,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

apiClient.interceptors.request.use(
  (config) => {
    if (inMemoryAccessToken && !config.headers?.Authorization) {
      config.headers = config.headers || {};
      config.headers.Authorization = `Bearer ${inMemoryAccessToken}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

const AUTH_SKIP_REFRESH_PATHS = [
  '/auth/login',
  '/auth/register',
  '/auth/refresh',
];

apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    const status = error.response?.status;
    const requestUrl = originalRequest?.url || '';

    const shouldAttemptRefresh =
      status === 401 &&
      originalRequest &&
      !originalRequest._retry &&
      !AUTH_SKIP_REFRESH_PATHS.some((path) => requestUrl.includes(path));

    if (shouldAttemptRefresh) {
      originalRequest._retry = true;
      try {
        if (!refreshPromise) {
          refreshPromise = axios
            .post(
              `${API_BASE_URL}/auth/refresh`,
              {},
              { withCredentials: true, timeout: API_TIMEOUT }
            )
            .then((res) => {
              const nextToken = res.data?.data?.accessToken || null;
              setAccessToken(nextToken);
              return nextToken;
            })
            .finally(() => {
              refreshPromise = null;
            });
        }

        const newToken = await refreshPromise;
        if (newToken) {
          originalRequest.headers = originalRequest.headers || {};
          originalRequest.headers.Authorization = `Bearer ${newToken}`;
          return apiClient(originalRequest);
        }
      } catch (refreshError) {
        clearAccessToken();
        unauthorizedHandler?.();
        refreshError.userMessage = getApiErrorMessage(
          refreshError,
          'Your session has expired. Please sign in again.'
        );
        return Promise.reject(refreshError);
      }
    }

    error.userMessage = getApiErrorMessage(error);
    return Promise.reject(error);
  }
);

export const apiConfig = {
  baseURL: API_BASE_URL,
  timeout: API_TIMEOUT,
};

export default apiClient;
