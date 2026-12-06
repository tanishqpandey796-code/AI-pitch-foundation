import apiClient, { clearAccessToken, setAccessToken } from './api';

export async function register(payload) {
  const { data } = await apiClient.post('/auth/register', payload);
  if (data?.data?.accessToken) {
    setAccessToken(data.data.accessToken);
  }
  return data.data;
}

export async function login(credentials) {
  const { data } = await apiClient.post('/auth/login', credentials);
  if (data?.data?.accessToken) {
    setAccessToken(data.data.accessToken);
  }
  return data.data;
}

let pendingSessionRestore = null;

export async function refreshSession() {
  if (!pendingSessionRestore) {
    pendingSessionRestore = apiClient
      .post('/auth/refresh', {})
      .then(({ data }) => {
        if (data?.data?.accessToken) {
          setAccessToken(data.data.accessToken);
        }
        return data.data;
      })
      .finally(() => {
        pendingSessionRestore = null;
      });
  }
  return pendingSessionRestore;
}

export async function logout() {
  try {
    await apiClient.post('/auth/logout');
  } finally {
    clearAccessToken();
  }
}

export async function getCurrentUser() {
  const { data } = await apiClient.get('/auth/me');
  return data.data?.user || null;
}
