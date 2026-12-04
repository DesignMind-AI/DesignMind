import app from './app.js';
import { env } from './config/env.js';
import { connectDatabase } from './config/database.js';
import mongoose from 'mongoose';

let server;

async function startServer() {
  await connectDatabase();
  server = app.listen(env.port, () => {
    console.info(`DesignMind API listening on port ${env.port}`);
  });
}

async function shutdown(signal) {
  console.info(`${signal} received. Shutting down...`);
  if (server) {
    server.close(async () => {
      await mongoose.disconnect();
      process.exit(0);
    });
  } else {
    await mongoose.disconnect();
    process.exit(0);
  }
}

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));

startServer().catch((error) => {
  console.error('Failed to start DesignMind API:', error);
  process.exit(1);
});
