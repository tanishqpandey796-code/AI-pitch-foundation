import apiClient from './api';

export async function searchWorkers(params = {}) {
  const { data } = await apiClient.get('/workers', { params });
  return {
    items: data.data || [],
    meta: data.meta || { page: 1, limit: 12, total: 0, totalPages: 1 },
  };
}

export async function getWorkerById(id) {
  const { data } = await apiClient.get(`/workers/${id}`);
  return data.data;
}

export async function getOwnWorkerProfile() {
  const { data } = await apiClient.get('/workers/profile');
  return data.data;
}

export async function updateOwnWorkerProfile(payload) {
  const { data } = await apiClient.put('/workers/profile', payload);
  return data.data;
}

export async function updateWorkerAvailability(isAvailable) {
  const { data } = await apiClient.put('/workers/availability', {
    isAvailable,
  });
  return data.data;
}
