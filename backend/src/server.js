import http from 'node:http';
import app from './app.js';
import { connectDatabase, disconnectDatabase } from './config/database.js';
import { env, validateRequiredEnv } from './config/env.js';
import { attachSocketServer } from './socket/socketServer.js';
import { setSocketIO } from './socket/socketEmitter.js';

async function startServer() {
  try {
    validateRequiredEnv({ requireDatabase: true });
    await connectDatabase();

    const httpServer = http.createServer(app);
    const io = attachSocketServer(httpServer);

    const server = httpServer.listen(env.port, () => {
      console.log(
        `Direct Services Platform API listening on port ${env.port} (${env.nodeEnv})`
      );
    });

    const shutdown = async (signal) => {
      console.log(`Received ${signal}. Closing server gracefully...`);
      io.close();
      setSocketIO(null);
      server.close(async () => {
        await disconnectDatabase();
        process.exit(0);
      });
    };

    process.on('SIGINT', () => shutdown('SIGINT'));
    process.on('SIGTERM', () => shutdown('SIGTERM'));
  } catch (error) {
    console.error('Failed to start backend server:', error.message);
    process.exit(1);
  }
}

startServer();
