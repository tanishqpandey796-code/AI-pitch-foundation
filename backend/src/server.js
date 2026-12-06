import app from './app.js';
import { connectDatabase, disconnectDatabase } from './config/database.js';
import { env, validateRequiredEnv } from './config/env.js';

async function startServer() {
  try {
    validateRequiredEnv({ requireDatabase: true });
    await connectDatabase();

    const server = app.listen(env.port, () => {
      console.log(
        `Direct Services Platform API listening on port ${env.port} (${env.nodeEnv})`
      );
    });

    const shutdown = async (signal) => {
      console.log(`Received ${signal}. Closing server gracefully...`);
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
