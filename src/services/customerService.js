import apiClient from './api';

export async function getCustomerProfile() {
  const { data } = await apiClient.get('/customers/profile');
  return data.data;
}

export async function updateCustomerProfile(payload) {
  const { data } = await apiClient.put('/customers/profile', payload);
  return data.data;
}
