import apiClient from './api';

export async function listCategories(params = {}) {
  const { data } = await apiClient.get('/categories', { params });
  return data.data || [];
}

export async function getCategoryById(id) {
  const { data } = await apiClient.get(`/categories/${id}`);
  return data.data;
}
