import './setupTestEnv.js';
import http from 'node:http';
import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import { io as createSocketClient } from 'socket.io-client';
import { MongoMemoryServer } from 'mongodb-memory-server';

import app from '../src/app.js';
import { connectDatabase, disconnectDatabase } from '../src/config/database.js';
import { attachSocketServer } from '../src/socket/socketServer.js';
import { setSocketIO } from '../src/socket/socketEmitter.js';
import { Category } from '../src/models/Category.js';
import { User } from '../src/models/User.js';
import { ChatMessage } from '../src/models/ChatMessage.js';
import { Notification } from '../src/models/Notification.js';
import { INITIAL_CATEGORIES } from '../src/scripts/seedCategories.js';
import { ACCOUNT_STATUSES, USER_ROLES } from '../src/constants/userRoles.js';

function waitForSocketEvent(socket, eventName, predicate = () => true, timeoutMs = 5000) {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      socket.off(eventName, handler);
      reject(new Error(`Timed out waiting for socket event "${eventName}"`));
    }, timeoutMs);

    const handler = (payload) => {
      if (predicate(payload)) {
        clearTimeout(timer);
        socket.off(eventName, handler);
        resolve(payload);
      }
    };

    socket.on(eventName, handler);
  });
}

function connectClient(baseUrl, token) {
  return createSocketClient(baseUrl, {
    auth: token ? { token } : undefined,
    transports: ['websocket'],
    forceNew: true,
    reconnection: false,
  });
}

describe('Task 07: Socket.IO Auth, Real-Time Booking Chat & Notifications', () => {
  let mongod;
  let httpServer;
  let ioServer;
  let baseUrl;

  let adminToken;
  let customerToken;
  let customerId;
  let workerToken;
  let workerId;
  let workerProfileId;
  let outsiderToken;
  let secondWorkerToken;
  let categoryId;
  let bookingId;
  let conversationId;

  const openSockets = [];

  before(async () => {
    mongod = await MongoMemoryServer.create();
    await connectDatabase(mongod.getUri());

    httpServer = http.createServer(app);
    ioServer = attachSocketServer(httpServer);

    await new Promise((resolve) => {
      httpServer.listen(0, '127.0.0.1', () => {
        const addr = httpServer.address();
        baseUrl = `http://127.0.0.1:${addr.port}`;
        resolve();
      });
    });

    for (const cat of INITIAL_CATEGORIES.slice(0, 2)) {
      await Category.updateOne(
        { slug: cat.slug },
        { $setOnInsert: { ...cat, isActive: true } },
        { upsert: true }
      );
    }
    const cat = await Category.findOne({ slug: 'electrician' });
    categoryId = String(cat._id);

    await User.create({
      name: 'Chat Admin',
      email: 'chat.admin@example.com',
      phone: '+15559900001',
      passwordHash: 'AdminStrong123!',
      role: USER_ROLES.ADMIN,
      accountStatus: ACCOUNT_STATUSES.ACTIVE,
    });

    const adminLogin = await request(app).post('/api/v1/auth/login').send({
      email: 'chat.admin@example.com',
      password: 'AdminStrong123!',
    });
    adminToken = adminLogin.body.data.accessToken;

    const custReg = await request(app).post('/api/v1/auth/register').send({
      name: 'Alice Customer',
      email: 'alice.chat@example.com',
      phone: '+15559900002',
      password: 'Password123!',
      role: 'customer',
    });
    customerToken = custReg.body.data.accessToken;
    customerId = custReg.body.data.user._id;

    const outsiderReg = await request(app).post('/api/v1/auth/register').send({
      name: 'Bob Outsider',
      email: 'bob.outsider@example.com',
      phone: '+15559900003',
      password: 'Password123!',
      role: 'customer',
    });
    outsiderToken = outsiderReg.body.data.accessToken;

    const workerReg = await request(app).post('/api/v1/auth/register').send({
      name: 'Sam Worker',
      email: 'sam.chat@example.com',
      phone: '+15559900004',
      password: 'Password123!',
      role: 'worker',
      profession: 'Licensed Electrician',
    });
    workerToken = workerReg.body.data.accessToken;
    workerId = workerReg.body.data.user._id;

    const w2Reg = await request(app).post('/api/v1/auth/register').send({
      name: 'Dave WorkerTwo',
      email: 'dave.chat@example.com',
      phone: '+15559900005',
      password: 'Password123!',
      role: 'worker',
      profession: 'Plumber',
    });
    secondWorkerToken = w2Reg.body.data.accessToken;

    const profileRes = await request(app)
      .put('/api/v1/workers/profile')
      .set('Authorization', `Bearer ${workerToken}`)
      .send({
        categories: [categoryId],
        startingPrice: 75,
        locationLabel: 'Downtown',
      });
    workerProfileId = profileRes.body.data._id;

    await request(app)
      .put('/api/v1/workers/availability')
      .set('Authorization', `Bearer ${workerToken}`)
      .send({ isAvailable: true });
  });

  after(async () => {
    for (const s of openSockets) {
      if (s.connected) s.disconnect();
      else s.close();
    }
    if (ioServer) ioServer.close();
    setSocketIO(null);
    if (httpServer) {
      await new Promise((resolve) => httpServer.close(resolve));
    }
    await disconnectDatabase();
    if (mongod) await mongod.stop();
  });

  it('rejects unauthenticated & invalid JWT socket connections and accepts verified users', async () => {
    const unauthSocket = connectClient(baseUrl, '');
    openSockets.push(unauthSocket);
    const unauthErr = await waitForSocketEvent(unauthSocket, 'connect_error');
    assert.match(unauthErr.message, /Unauthorized/i);

    const invalidSocket = connectClient(baseUrl, 'not-a-valid-jwt');
    openSockets.push(invalidSocket);
    const invalidErr = await waitForSocketEvent(invalidSocket, 'connect_error');
    assert.match(invalidErr.message, /Unauthorized/i);

    const custSocket = connectClient(baseUrl, customerToken);
    openSockets.push(custSocket);
    await waitForSocketEvent(custSocket, 'connect');
    assert.equal(custSocket.connected, true);
    custSocket.disconnect();
  });

  it('triggers real-time & offline persisted notifications for admin approvals & booking lifecycle', async () => {
    // Worker receives notification on admin approve while connected
    const workerSocket = connectClient(baseUrl, workerToken);
    openSockets.push(workerSocket);
    await waitForSocketEvent(workerSocket, 'connect');

    const approveNotifPromise = waitForSocketEvent(
      workerSocket,
      'notification:new',
      (p) => p.notification?.type === 'verification'
    );

    const approveRes = await request(app)
      .patch(`/api/v1/admin/workers/${workerProfileId}/approve`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ note: 'Identity verified' });
    assert.equal(approveRes.status, 200);

    const approveEvent = await approveNotifPromise;
    assert.equal(approveEvent.notification.title, 'Verification Approved');

    // Customer creates booking -> Worker receives notification:new in real time
    const bookingNotifPromise = waitForSocketEvent(
      workerSocket,
      'notification:new',
      (p) => p.notification?.title?.includes('New Booking Request')
    );

    const bookingRes = await request(app)
      .post('/api/v1/bookings')
      .set('Authorization', `Bearer ${customerToken}`)
      .send({
        workerId: workerProfileId,
        categoryId,
        serviceAddress: '101 Oak Ave, Downtown',
        serviceTitle: 'Panel Inspection',
        scheduledDate: '2026-12-28',
        timeSlot: '09:00 AM - 11:00 AM',
        paymentMethod: 'CASH',
      });
    assert.equal(bookingRes.status, 201);
    bookingId = bookingRes.body.data._id;

    const bookingNotif = await bookingNotifPromise;
    assert.equal(String(bookingNotif.notification.relatedBooking), bookingId);

    // Offline customer gets persisted notification when worker accepts
    const acceptRes = await request(app)
      .patch(`/api/v1/worker/bookings/${bookingId}/accept`)
      .set('Authorization', `Bearer ${workerToken}`);
    assert.equal(acceptRes.status, 200);

    // Customer comes online and fetches saved offline notifications
    const custNotifsRes = await request(app)
      .get('/api/v1/notifications')
      .set('Authorization', `Bearer ${customerToken}`);
    assert.equal(custNotifsRes.status, 200);
    assert.ok(
      custNotifsRes.body.data.some((n) =>
        n.title.includes('Booking Accepted')
      )
    );
    const unreadRes = await request(app)
      .get('/api/v1/notifications/unread-count')
      .set('Authorization', `Bearer ${customerToken}`);
    assert.ok(unreadRes.body.data.unreadCount >= 1);

    const firstNotifId = custNotifsRes.body.data[0]._id;
    const markOneRes = await request(app)
      .patch(`/api/v1/notifications/${firstNotifId}/read`)
      .set('Authorization', `Bearer ${customerToken}`);
    assert.equal(markOneRes.status, 200);
    assert.equal(markOneRes.body.data.isRead, true);

    const markAllRes = await request(app)
      .patch('/api/v1/notifications/read-all')
      .set('Authorization', `Bearer ${customerToken}`);
    assert.equal(markAllRes.status, 200);

    const afterReadUnread = await request(app)
      .get('/api/v1/notifications/unread-count')
      .set('Authorization', `Bearer ${customerToken}`);
    assert.equal(afterReadUnread.body.data.unreadCount, 0);

    // Confirm -> Start -> Complete notify participants
    const confirmPromise = waitForSocketEvent(
      workerSocket,
      'notification:new',
      (p) => p.notification?.title?.includes('Booking Confirmed')
    );
    await request(app)
      .patch(`/api/v1/bookings/${bookingId}/confirm`)
      .set('Authorization', `Bearer ${customerToken}`);
    await confirmPromise;

    workerSocket.disconnect();

    await request(app)
      .patch(`/api/v1/worker/bookings/${bookingId}/start`)
      .set('Authorization', `Bearer ${workerToken}`);
    await request(app)
      .patch(`/api/v1/worker/bookings/${bookingId}/complete`)
      .set('Authorization', `Bearer ${workerToken}`)
      .send({ finalPrice: 90 });

    const custAfterComplete = await request(app)
      .get('/api/v1/notifications')
      .set('Authorization', `Bearer ${customerToken}`);
    assert.ok(
      custAfterComplete.body.data.some((n) =>
        n.title.includes('Service Completed')
      )
    );
    assert.ok(
      custAfterComplete.body.data.some((n) =>
        n.title.includes('Service Started')
      )
    );

    // Admin received new worker registration alerts earlier
    const adminNotifs = await request(app)
      .get('/api/v1/notifications')
      .set('Authorization', `Bearer ${adminToken}`);
    assert.ok(
      adminNotifs.body.data.some((n) =>
        n.title.includes('New Worker Registration')
      )
    );

    // Admin rejection, document request, and suspension notify worker
    const docsRes = await request(app)
      .patch(`/api/v1/admin/workers/${workerProfileId}/request-documents`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ reason: 'Upload license renewal' });
    assert.equal(docsRes.status, 200);
    const rejRes = await request(app)
      .patch(`/api/v1/admin/workers/${workerProfileId}/reject`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ reason: 'Incomplete file' });
    assert.equal(rejRes.status, 200);
    const suspRes = await request(app)
      .patch(`/api/v1/admin/workers/${workerProfileId}/suspend`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ reason: 'Policy hold' });
    assert.equal(suspRes.status, 200);

    const workerNotifs = await Notification.find({ user: workerId });
    const titles = workerNotifs.map((n) => n.title);
    assert.ok(titles.includes('Additional Verification Details Requested'));
    assert.ok(titles.includes('Verification Rejected'));
    assert.ok(titles.includes('Worker Account Suspended'));

    // Re-approve worker & restore availability for subsequent chat tests
    await request(app)
      .patch(`/api/v1/admin/workers/${workerProfileId}/approve`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ note: 'Reinstated' });
    await request(app)
      .put('/api/v1/workers/availability')
      .set('Authorization', `Bearer ${workerToken}`)
      .send({ isAvailable: true });
  });

  it('enforces booking chat rules, room membership, realtime messaging, read receipts & cancel lock', async () => {
    // Ensure a PENDING booking cannot access chat yet
    const pendingBookingRes = await request(app)
      .post('/api/v1/bookings')
      .set('Authorization', `Bearer ${customerToken}`)
      .send({
        workerId: workerProfileId,
        categoryId,
        serviceAddress: '101 Oak Ave, Downtown',
        serviceTitle: 'Pending Chat Lock Test',
        scheduledDate: '2026-12-29',
        timeSlot: '02:00 PM - 04:00 PM',
        paymentMethod: 'CASH',
      });
    assert.equal(pendingBookingRes.status, 201);
    const pendingBookingId = pendingBookingRes.body.data._id;

    const pendingChatAttempt = await request(app)
      .get(`/api/v1/chat/conversations/${pendingBookingId}/messages`)
      .set('Authorization', `Bearer ${customerToken}`);
    assert.equal(pendingChatAttempt.status, 400);

    // Worker accepts second booking -> conversation unlocks
    await request(app)
      .patch(`/api/v1/worker/bookings/${pendingBookingId}/accept`)
      .set('Authorization', `Bearer ${workerToken}`);

    const convListRes = await request(app)
      .get('/api/v1/chat/conversations')
      .set('Authorization', `Bearer ${customerToken}`);
    assert.equal(convListRes.status, 200);
    const activeConv = convListRes.body.data.find(
      (c) => String(c.bookingId?._id) === pendingBookingId
    );
    assert.ok(activeConv);
    conversationId = activeConv._id;

    // Unrelated users & Admin blocked from reading or joining conversation
    const outsiderRes = await request(app)
      .get(`/api/v1/chat/conversations/${conversationId}/messages`)
      .set('Authorization', `Bearer ${outsiderToken}`);
    assert.equal(outsiderRes.status, 403);

    const secondWorkerRes = await request(app)
      .get(`/api/v1/chat/conversations/${conversationId}/messages`)
      .set('Authorization', `Bearer ${secondWorkerToken}`);
    assert.equal(secondWorkerRes.status, 403);

    const adminChatRes = await request(app)
      .get(`/api/v1/chat/conversations/${conversationId}/messages`)
      .set('Authorization', `Bearer ${adminToken}`);
    assert.equal(adminChatRes.status, 403);

    // Connect sockets for Customer, Worker & Outsider
    const custSocket = connectClient(baseUrl, customerToken);
    const workerSocket = connectClient(baseUrl, workerToken);
    const outsiderSocket = connectClient(baseUrl, outsiderToken);
    openSockets.push(custSocket, workerSocket, outsiderSocket);

    await Promise.all([
      waitForSocketEvent(custSocket, 'connect'),
      waitForSocketEvent(workerSocket, 'connect'),
      waitForSocketEvent(outsiderSocket, 'connect'),
    ]);

    // Outsider rejected on conversation:join
    const outsiderJoinAck = await new Promise((resolve) =>
      outsiderSocket.emit('conversation:join', { conversationId }, resolve)
    );
    assert.equal(outsiderJoinAck.ok, false);

    // Customer & Worker join conversation room
    const custJoinAck = await new Promise((resolve) =>
      custSocket.emit('conversation:join', { conversationId }, resolve)
    );
    const workerJoinAck = await new Promise((resolve) =>
      workerSocket.emit('conversation:join', { conversationId }, resolve)
    );
    assert.equal(custJoinAck.ok, true);
    assert.equal(workerJoinAck.ok, true);

    // Validation: reject empty & > 2000 char messages
    const emptyAck = await new Promise((resolve) =>
      custSocket.emit('message:send', { conversationId, message: '   ' }, resolve)
    );
    assert.equal(emptyAck.ok, false);

    const tooLongAck = await new Promise((resolve) =>
      custSocket.emit(
        'message:send',
        { conversationId, message: 'x'.repeat(2005) },
        resolve
      )
    );
    assert.equal(tooLongAck.ok, false);

    // Typing indicator flows from Customer to Worker
    const typingStartPromise = waitForSocketEvent(workerSocket, 'typing:start');
    custSocket.emit('typing:start', { conversationId });
    const typingPayload = await typingStartPromise;
    assert.equal(typingPayload.conversationId, conversationId);
    assert.equal(typingPayload.userId, String(customerId));

    // Customer sends message via Socket.IO -> persists in MongoDB -> Worker receives in real time
    const workerRecvPromise = waitForSocketEvent(
      workerSocket,
      'message:new',
      (m) => m.message === 'Hello Sam, when can you arrive?'
    );
    const sendAck = await new Promise((resolve) =>
      custSocket.emit(
        'message:send',
        { conversationId, message: 'Hello Sam, when can you arrive?' },
        resolve
      )
    );
    assert.equal(sendAck.ok, true);
    const recvMsg = await workerRecvPromise;
    assert.equal(recvMsg.message, 'Hello Sam, when can you arrive?');

    const dbMsg = await ChatMessage.findById(sendAck.data._id);
    assert.ok(dbMsg);
    assert.equal(String(dbMsg.senderId), String(customerId));

    // Worker unread count is 1 before reading
    const workerConvs = await request(app)
      .get('/api/v1/chat/conversations')
      .set('Authorization', `Bearer ${workerToken}`);
    const targetConv = workerConvs.body.data.find((c) => c._id === conversationId);
    assert.equal(targetConv.unreadCount, 1);

    // Worker marks conversation read -> Customer receives message:read
    const readReceiptPromise = waitForSocketEvent(custSocket, 'message:read');
    const readAck = await new Promise((resolve) =>
      workerSocket.emit('message:read', { conversationId }, resolve)
    );
    assert.equal(readAck.ok, true);
    assert.equal(readAck.data.updatedCount, 1);
    const readEvent = await readReceiptPromise;
    assert.equal(readEvent.conversationId, conversationId);

    // Cancel the booking -> history remains readable, new messages blocked
    await request(app)
      .patch(`/api/v1/bookings/${pendingBookingId}/cancel`)
      .set('Authorization', `Bearer ${customerToken}`)
      .send({ reason: 'Rescheduling later' });

    const historyAfterCancel = await request(app)
      .get(`/api/v1/chat/conversations/${conversationId}/messages`)
      .set('Authorization', `Bearer ${customerToken}`);
    assert.equal(historyAfterCancel.status, 200);
    assert.equal(historyAfterCancel.body.data.messages.length, 1);
    assert.equal(historyAfterCancel.body.data.conversation.canSend, false);

    const blockedSendRest = await request(app)
      .post(`/api/v1/chat/conversations/${conversationId}/messages`)
      .set('Authorization', `Bearer ${workerToken}`)
      .send({ message: 'Should fail after cancellation' });
    assert.equal(blockedSendRest.status, 400);

    const blockedSendSocket = await new Promise((resolve) =>
      workerSocket.emit(
        'message:send',
        { conversationId, message: 'Blocked' },
        resolve
      )
    );
    assert.equal(blockedSendSocket.ok, false);
  });
});
