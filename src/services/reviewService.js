import apiClient from './api';

export async function createReview(payload) {
  const { data } = await apiClient.post('/reviews', payload);
  return data.data;
}

export async function listWorkerReviews(workerId, params = {}) {
  const { data } = await apiClient.get(`/workers/${workerId}/reviews`, {
    params,
  });
  return {
    items: data.data || [],
    meta: data.meta || { page: 1, limit: 10, total: 0, totalPages: 1 },
  };
}
