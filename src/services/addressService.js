import apiClient from './api';

export async function listAddresses() {
  const { data } = await apiClient.get('/addresses');
  return data.data || [];
}

export async function createAddress(payload) {
  const { data } = await apiClient.post('/addresses', payload);
  return data.data;
}

export async function updateAddress(id, payload) {
  const { data } = await apiClient.put(`/addresses/${id}`, payload);
  return data.data;
}

export async function deleteAddress(id) {
  const { data } = await apiClient.delete(`/addresses/${id}`);
  return data.data;
}
