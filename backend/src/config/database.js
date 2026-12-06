import mongoose from 'mongoose';
import { env, validateRequiredEnv } from './env.js';

/**
 * Connects to MongoDB Atlas (or configured MongoDB URI) via Mongoose.
 */
export async function connectDatabase(uriOverride) {
  const targetUri = uriOverride || env.mongoUri;
  if (!targetUri) {
    validateRequiredEnv({ requireDatabase: true });
  }

  mongoose.set('strictQuery', true);

  const connection = await mongoose.connect(targetUri, {
    autoIndex: env.nodeEnv !== 'production',
  });

  return connection;
}

export async function disconnectDatabase() {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
}
