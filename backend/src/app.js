import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import cookieParser from 'cookie-parser';
import rateLimit from 'express-rate-limit';
import mongoose from 'mongoose';

import { env } from './config/env.js';
import { sanitizeRequest } from './middleware/validateMiddleware.js';
import { errorHandler, notFoundHandler } from './middleware/errorMiddleware.js';
import { ApiResponse } from './utils/ApiResponse.js';

import authRoutes from './routes/authRoutes.js';
import customerRoutes, { addressRouter } from './routes/customerRoutes.js';
import workerRoutes from './routes/workerRoutes.js';
import categoryRoutes from './routes/categoryRoutes.js';
import bookingRoutes, {
  workerBookingRouter,
} from './routes/bookingRoutes.js';
import reviewRoutes from './routes/reviewRoutes.js';
import adminRoutes from './routes/adminRoutes.js';
import chatRoutes from './routes/chatRoutes.js';
import notificationRoutes from './routes/notificationRoutes.js';
import paymentRoutes from './routes/paymentRoutes.js';
import webhookRoutes from './routes/webhookRoutes.js';

const app = express();

// Security & CORS
app.use(helmet());

const allowedOrigins = env.corsOrigin
  .split(',')
  .map((item) => item.trim())
  .filter(Boolean);

app.use(
  cors({
    origin: allowedOrigins.length > 0 ? allowedOrigins : false,
    credentials: true,
  })
);

// Body & cookie parsing & NoSQL injection sanitization
app.use(cookieParser());

// Raw unmodified JSON body required for Razorpay webhook HMAC SHA256 verification
app.use(
  '/api/v1/webhooks',
  express.raw({ type: 'application/json', limit: '1mb' }),
  webhookRoutes
);

app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true, limit: '1mb' }));
app.use(sanitizeRequest);

// Request logging
if (env.nodeEnv !== 'test') {
  app.use(morgan(env.nodeEnv === 'production' ? 'combined' : 'dev'));
}

// Global API rate limiter
const apiLimiter = rateLimit({
  windowMs: env.rateLimitWindowMs,
  max: env.rateLimitMax,
  skip: () => env.nodeEnv === 'test',
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    statusCode: 429,
    message: 'Too many requests, please try again later.',
  },
});

app.use('/api/v1', apiLimiter);

// Health endpoint reporting live server, database connection state, and timestamp
app.get('/api/v1/health', (_req, res) => {
  const dbReady = mongoose.connection.readyState === 1;
  res.status(200).json(
    new ApiResponse(
      200,
      {
        status: 'ok',
        version: 'v1',
        database: dbReady ? 'connected' : 'disconnected',
        environment: env.nodeEnv,
        timestamp: new Date().toISOString(),
      },
      'Direct Services Platform API is healthy'
    )
  );
});

// Versioned API routes
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/customers', customerRoutes);
app.use('/api/v1/addresses', addressRouter);
app.use('/api/v1/workers', workerRoutes);
app.use('/api/v1/categories', categoryRoutes);
app.use('/api/v1/bookings', bookingRoutes);
app.use('/api/v1/worker/bookings', workerBookingRouter);
app.use('/api/v1/reviews', reviewRoutes);
app.use('/api/v1/admin', adminRoutes);
app.use('/api/v1/chat', chatRoutes);
app.use('/api/v1/notifications', notificationRoutes);
app.use('/api/v1/payments', paymentRoutes);

// 404 & Central Error Handling
app.use(notFoundHandler);
app.use(errorHandler);

export default app;
