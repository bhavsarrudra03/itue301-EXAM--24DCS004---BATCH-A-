/**
 * Starts an in-memory MongoDB (real mongod binary, port 27017, data in temp dir)
 * and keeps running. Use this when MongoDB is not installed on the machine.
 * The backend connects to it via the normal MONGO_URI.
 */
const { MongoMemoryServer } = require('mongodb-memory-server');

(async () => {
  const mongod = await MongoMemoryServer.create({
    instance: { port: 27017, ip: '127.0.0.1', dbName: 'swiftparcel' }
  });
  console.log('[MONGO] In-memory MongoDB running at:', mongod.getUri());
  console.log('[MONGO] Press Ctrl+C to stop.');
  // keep process alive
  setInterval(() => {}, 1 << 30);
})().catch((err) => {
  console.error('[MONGO] failed to start:', err.message);
  process.exit(1);
});
