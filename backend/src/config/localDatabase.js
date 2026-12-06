import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import mongoose from 'mongoose';
import { MongoClient } from 'mongodb';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { disconnectDatabase } from './database.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const BACKEND_ROOT = path.resolve(__dirname, '../..');
export const DEFAULT_LOCAL_DB_PATH = path.join(BACKEND_ROOT, '.data', 'mongodb');

export async function startLocalDiskMongo({
  dbPath = DEFAULT_LOCAL_DB_PATH,
  dbName = 'direct_services',
} = {}) {
  fs.mkdirSync(dbPath, { recursive: true });
  const mongod = await MongoMemoryServer.create({
    instance: {
      dbPath,
      storageEngine: 'wiredTiger',
      dbName,
    },
  });
  const baseUri = mongod.getUri().replace(/\/$/, '');
  const localUri = `${baseUri}/${dbName}`;
  return { mongod, localUri, dbPath };
}

/**
 * Flushes WiredTiger dirty cache, disconnects Mongoose cleanly so no pool
 * timers dangle, sends an explicit admin shutdown command so Windows writes
 * checkpoints cleanly, and stops MongoMemoryServer without deleting dbPath.
 */
export async function gracefulStopLocalMongod(mongod) {
  let uri = '';
  try {
    if (mongod?.state === 'running') {
      uri = mongod.getUri('admin');
    }
    if (mongoose.connection.readyState === 1 && mongoose.connection.db) {
      await mongoose.connection.db.admin().command({ fsync: 1 });
    }
  } catch {
    // Proceed to disconnect & shutdown
  }

  await disconnectDatabase();

  if (uri) {
    let client;
    try {
      client = await MongoClient.connect(uri, {
        serverSelectionTimeoutMS: 2000,
        directConnection: true,
      });
      await client.db('admin').command({ shutdown: 1, timeoutSecs: 2 }).catch(() => {});
    } catch {
      // Ignore connection closed error on shutdown
    } finally {
      if (client) {
        await client.close().catch(() => {});
      }
    }
  }

  if (mongod) {
    await mongod.stop({ doCleanup: false });
  }
}
