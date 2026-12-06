import { Server } from 'socket.io';
import { env } from '../config/env.js';
import { User } from '../models/User.js';
import { ACCOUNT_STATUSES } from '../constants/userRoles.js';
import { verifyAccessToken } from '../utils/generateToken.js';
import {
  markConversationMessagesRead,
  resolveAuthorizedConversation,
  sendMessageToConversation,
} from '../services/chatService.js';
import {
  getConversationRoom,
  getUserRoom,
  setSocketIO,
} from './socketEmitter.js';

const SOCKET_WINDOW_MS = 10_000;
const SOCKET_MAX_MESSAGES_PER_WINDOW = 30;

function extractSocketToken(socket) {
  const authToken = socket.handshake.auth?.token;
  if (typeof authToken === 'string' && authToken.trim()) {
    return authToken.replace(/^Bearer\s+/i, '').trim();
  }
  const headerAuth = socket.handshake.headers?.authorization;
  if (typeof headerAuth === 'string' && headerAuth.startsWith('Bearer ')) {
    return headerAuth.slice(7).trim();
  }
  return '';
}

function createSocketRateLimiter() {
  const timestamps = [];
  return () => {
    const now = Date.now();
    while (timestamps.length > 0 && now - timestamps[0] > SOCKET_WINDOW_MS) {
      timestamps.shift();
    }
    if (timestamps.length >= SOCKET_MAX_MESSAGES_PER_WINDOW) {
      return false;
    }
    timestamps.push(now);
    return true;
  };
}

function sendAck(ack, payload) {
  if (typeof ack === 'function') {
    ack(payload);
  }
}

export function attachSocketServer(httpServer) {
  const allowedOrigins = env.corsOrigin
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);

  const io = new Server(httpServer, {
    cors: {
      origin: allowedOrigins.length > 0 ? allowedOrigins : false,
      credentials: true,
    },
  });

  // Strict JWT WebSocket authentication middleware
  io.use(async (socket, next) => {
    try {
      const token = extractSocketToken(socket);
      if (!token) {
        return next(new Error('Unauthorized: missing access token'));
      }

      const decoded = verifyAccessToken(token);
      const user = await User.findById(decoded.sub);
      if (!user) {
        return next(new Error('Unauthorized: user account not found'));
      }
      if (user.accountStatus !== ACCOUNT_STATUSES.ACTIVE) {
        return next(new Error('Forbidden: account is not active'));
      }

      socket.user = user;
      return next();
    } catch {
      return next(new Error('Unauthorized: invalid or expired token'));
    }
  });

  io.on('connection', (socket) => {
    const user = socket.user;
    const allowMessage = createSocketRateLimiter();

    // Automatically subscribe user to their private notification & user-scoped room
    socket.join(getUserRoom(user._id));

    socket.on('conversation:join', async (payload = {}, ack) => {
      try {
        const conversationId = payload?.conversationId;
        if (!conversationId || typeof conversationId !== 'string') {
          return sendAck(ack, { ok: false, error: 'conversationId is required' });
        }

        const conversation = await resolveAuthorizedConversation(
          conversationId,
          user
        );
        const room = getConversationRoom(conversation._id);
        await socket.join(room);
        return sendAck(ack, {
          ok: true,
          conversationId: String(conversation._id),
        });
      } catch (error) {
        return sendAck(ack, {
          ok: false,
          error: error?.message || 'Unable to join conversation',
        });
      }
    });

    socket.on('message:send', async (payload = {}, ack) => {
      try {
        if (!allowMessage()) {
          return sendAck(ack, {
            ok: false,
            error: 'Rate limit exceeded. Slow down sending messages.',
          });
        }

        const conversationId = payload?.conversationId;
        if (!conversationId || typeof conversationId !== 'string') {
          return sendAck(ack, { ok: false, error: 'conversationId is required' });
        }

        const savedMessage = await sendMessageToConversation({
          conversationId,
          user,
          rawMessage: payload?.message,
        });

        return sendAck(ack, { ok: true, data: savedMessage });
      } catch (error) {
        return sendAck(ack, {
          ok: false,
          error: error?.message || 'Failed to send message',
        });
      }
    });

    socket.on('message:read', async (payload = {}, ack) => {
      try {
        const conversationId = payload?.conversationId;
        if (!conversationId || typeof conversationId !== 'string') {
          return sendAck(ack, { ok: false, error: 'conversationId is required' });
        }

        const result = await markConversationMessagesRead(conversationId, user);
        return sendAck(ack, { ok: true, data: result });
      } catch (error) {
        return sendAck(ack, {
          ok: false,
          error: error?.message || 'Failed to mark messages read',
        });
      }
    });

    socket.on('typing:start', async (payload = {}) => {
      try {
        const conversationId = payload?.conversationId;
        if (!conversationId || typeof conversationId !== 'string') return;
        const conversation = await resolveAuthorizedConversation(
          conversationId,
          user
        );
        socket.to(getConversationRoom(conversation._id)).emit('typing:start', {
          conversationId: String(conversation._id),
          userId: String(user._id),
          name: user.name,
        });
      } catch {
        // Silently drop unauthorized typing events
      }
    });

    socket.on('typing:stop', async (payload = {}) => {
      try {
        const conversationId = payload?.conversationId;
        if (!conversationId || typeof conversationId !== 'string') return;
        const conversation = await resolveAuthorizedConversation(
          conversationId,
          user
        );
        socket.to(getConversationRoom(conversation._id)).emit('typing:stop', {
          conversationId: String(conversation._id),
          userId: String(user._id),
        });
      } catch {
        // Silently drop unauthorized typing events
      }
    });

    socket.on('disconnect', () => {
      // Rooms are cleaned up automatically by Socket.IO
    });
  });

  setSocketIO(io);
  return io;
}
