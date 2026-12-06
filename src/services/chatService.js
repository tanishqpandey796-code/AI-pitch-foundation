import apiClient from './api';

export async function listConversations(params = {}) {
  const { data } = await apiClient.get('/chat/conversations', { params });
  return {
    items: data.data || [],
    meta: data.meta || {
      page: 1,
      limit: 20,
      total: 0,
      totalPages: 1,
      totalUnreadMessages: 0,
    },
  };
}

export async function getConversationMessages(conversationId, params = {}) {
  const { data } = await apiClient.get(
    `/chat/conversations/${conversationId}/messages`,
    { params }
  );
  return {
    conversation: data.data?.conversation || null,
    items: data.data?.messages || [],
    meta: data.meta || { page: 1, limit: 50, total: 0, totalPages: 1 },
  };
}

export async function sendConversationMessage(conversationId, message) {
  const { data } = await apiClient.post(
    `/chat/conversations/${conversationId}/messages`,
    { message }
  );
  return data.data;
}

export async function markConversationRead(conversationId) {
  const { data } = await apiClient.patch(
    `/chat/conversations/${conversationId}/read`
  );
  return data.data;
}
