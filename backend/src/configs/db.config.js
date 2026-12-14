import mongoose from 'mongoose';
import { seedIfEmpty } from './seed.js';

let memoryServer = null;
let connectPromise = null;

export const connectDB = async () => {
  if (mongoose.connection.readyState === 1) return;
  if (connectPromise) return connectPromise;

  connectPromise = (async () => {
    try {
      await mongoose.connect(process.env.MONGODB_URI, {
        serverSelectionTimeoutMS: 5000,
      });
      console.log('MongoDB Atlas connected');
      try {
        await seedIfEmpty();
      } catch (seedErr) {
        console.warn('Seed skipped:', seedErr.message);
      }
    } catch (atlasErr) {
      if (process.env.VERCEL) {
        connectPromise = null;
        throw atlasErr;
      }
      console.warn('MongoDB Atlas unreachable (check IP whitelist), starting local MongoMemoryServer fallback:', atlasErr.message);
      const { MongoMemoryServer } = await import('mongodb-memory-server');
      memoryServer = await MongoMemoryServer.create();
      const uri = memoryServer.getUri();
      await mongoose.connect(uri);
      console.log('Local MongoMemoryServer connected at', uri);
      await seedIfEmpty();
    }
  })();

  return connectPromise;
};
