import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import 'dotenv/config';

import app from '../app.js';
import { connectDatabase } from '../config/database.js';
import { env, validateRequiredEnv } from '../config/env.js';
import {
  DEFAULT_LOCAL_DB_PATH,
  gracefulStopLocalMongod,
  startLocalDiskMongo,
} from '../config/localDatabase.js';
import { Category } from '../models/Category.js';
import { attachSocketServer } from '../socket/socketServer.js';
import { setSocketIO } from '../socket/socketEmitter.js';
import { INITIAL_CATEGORIES } from './seedCategories.js';

const __filename = fileURLToPath(import.meta.url);

async function seedMissingInitialCategories() {
  for (const category of INITIAL_CATEGORIES) {
    await Category.updateOne(
      { slug: category.slug },
      { $setOnInsert: { ...category, isActive: true } },
      { upsert: true }
    );
  }
}

export async function startLocalEnvironment({
  dbPath = DEFAULT_LOCAL_DB_PATH,
  dbName = 'direct_services',
  port = env.port,
  quiet = false,
} = {}) {
  validateRequiredEnv({ requireDatabase: false });

  const { mongod, localUri } = await startLocalDiskMongo({ dbPath, dbName });
  process.env.MONGODB_URI = localUri;

  await connectDatabase(localUri);
  await seedMissingInitialCategories();

  const httpServer = http.createServer(app);
  const io = attachSocketServer(httpServer);

  const server = await new Promise((resolve) => {
    httpServer.listen(port, () => {
      if (!quiet) {
        console.log(
          `Local persistent MongoDB (WiredTiger) started at ${dbPath}`
        );
        console.log(
          `Direct Services Platform API + Socket.IO listening on http://localhost:${port} (dev:local)`
        );
      }
      resolve(httpServer);
    });
  });

  let closed = false;
  const stopAll = async (signal) => {
    if (closed) return;
    closed = true;
    if (!quiet && signal) {
      console.log(
        `Received ${signal}. Shutting down server and preserving local DB files...`
      );
    }
    io.close();
    setSocketIO(null);
    await new Promise((resolve) => {
      server.close(() => resolve());
    });
    await gracefulStopLocalMongod(mongod);
  };

  return {
    mongod,
    server,
    io,
    dbPath,
    localUri,
    stopAll,
  };
}

if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  let envHandle;
  const handleSignal = async (signal) => {
    try {
      if (envHandle) {
        await envHandle.stopAll(signal);
      }
      process.exit(0);
    } catch (error) {
      console.error('Error during local environment shutdown:', error.message);
      process.exit(1);
    }
  };

  process.on('SIGINT', () => handleSignal('SIGINT'));
  process.on('SIGTERM', () => handleSignal('SIGTERM'));

  startLocalEnvironment()
    .then((handle) => {
      envHandle = handle;
    })
    .catch(async (error) => {
      console.error(
        'Failed to start local development environment:',
        error.message
      );
      if (envHandle) {
        await envHandle.stopAll().catch(() => {});
      }
      process.exit(1);
    });
}
