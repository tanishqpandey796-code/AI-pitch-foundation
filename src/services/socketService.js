import { io } from 'socket.io-client';
import { getAccessToken } from './api';

function resolveSocketOrigin() {
  const apiUrl = import.meta.env.VITE_API_BASE_URL || '';
  if (apiUrl.startsWith('http://') || apiUrl.startsWith('https://')) {
    try {
      return new URL(apiUrl).origin;
    } catch {
      // Fall through to window origin
    }
  }
  if (typeof window !== 'undefined') {
    return window.location.origin;
  }
  return 'http://localhost:5000';
}

let socketInstance = null;

export function getSocket() {
  return socketInstance;
}

export function connectSocket(tokenOverride) {
  const token = tokenOverride || getAccessToken();
  if (!token) return null;

  if (socketInstance) {
    socketInstance.auth = { token };
    if (!socketInstance.connected) {
      socketInstance.connect();
    }
    return socketInstance;
  }

  socketInstance = io(resolveSocketOrigin(), {
    auth: { token },
    withCredentials: true,
    transports: ['websocket', 'polling'],
    autoConnect: true,
    reconnection: true,
    reconnectionAttempts: 10,
    reconnectionDelay: 1000,
  });

  return socketInstance;
}

export function refreshSocketAuth(nextToken) {
  if (!nextToken) {
    disconnectSocket();
    return null;
  }

  if (!socketInstance) {
    return connectSocket(nextToken);
  }

  socketInstance.auth = { token: nextToken };
  if (socketInstance.connected) {
    socketInstance.disconnect().connect();
  } else {
    socketInstance.connect();
  }
  return socketInstance;
}

export function disconnectSocket() {
  if (socketInstance) {
    socketInstance.removeAllListeners();
    socketInstance.disconnect();
    socketInstance = null;
  }
}

export function onSocketEvent(event, handler) {
  if (!socketInstance) return () => {};
  socketInstance.on(event, handler);
  return () => {
    socketInstance?.off(event, handler);
  };
}

export function emitSocketEvent(event, payload) {
  if (!socketInstance?.connected) return false;
  socketInstance.emit(event, payload);
  return true;
}

export function emitSocketWithAck(event, payload, timeoutMs = 8000) {
  return new Promise((resolve, reject) => {
    if (!socketInstance?.connected) {
      reject(new Error('Real-time connection is unavailable'));
      return;
    }

    const timer = setTimeout(() => {
      reject(new Error('Real-time request timed out'));
    }, timeoutMs);

    socketInstance.emit(event, payload, (response) => {
      clearTimeout(timer);
      if (response && response.ok === false) {
        reject(new Error(response.error || 'Real-time action failed'));
        return;
      }
      resolve(response);
    });
  });
}
