import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';

// A real MongoDB that lives only in memory for the duration of a test file.
// Tests never touch the Atlas database from .env.
//
// Usage in a test file:
//   beforeAll(connectTestDb, 60000);
//   afterEach(clearTestDb);
//   afterAll(closeTestDb);

let server: MongoMemoryServer;

export const connectTestDb = async () => {
  server = await MongoMemoryServer.create();
  await mongoose.connect(server.getUri());
};

// Every test starts with an empty database.
export const clearTestDb = async () => {
  await mongoose.connection.db.dropDatabase();
};

export const closeTestDb = async () => {
  await mongoose.disconnect();
  await server.stop();
};
