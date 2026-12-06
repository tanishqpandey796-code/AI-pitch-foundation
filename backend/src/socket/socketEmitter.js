let ioInstance = null;

export function setSocketIO(io) {
  ioInstance = io;
}

export function getSocketIO() {
  return ioInstance;
}

export function getUserRoom(userId) {
  return `user:${String(userId)}`;
}

export function getConversationRoom(conversationId) {
  return `conversation:${String(conversationId)}`;
}

export function emitToUser(userId, event, payload) {
  if (!ioInstance || !userId) return;
  ioInstance.to(getUserRoom(userId)).emit(event, payload);
}

export function emitToConversation(conversationId, event, payload) {
  if (!ioInstance || !conversationId) return;
  ioInstance.to(getConversationRoom(conversationId)).emit(event, payload);
}
