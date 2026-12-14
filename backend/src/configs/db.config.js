import mongoose from 'mongoose';
import { seedIfEmpty } from './seed.js';

let memoryServer = null;

export const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI, {
      serverSelectionTimeoutMS: 5000,
    });
    console.log('MongoDB Atlas connected');
    await seedIfEmpty();
  } catch (atlasErr) {
    console.warn('MongoDB Atlas unreachable (check IP whitelist), starting local MongoMemoryServer fallback:', atlasErr.message);
    const { MongoMemoryServer } = await import('mongodb-memory-server');
    memoryServer = await MongoMemoryServer.create();
    const uri = memoryServer.getUri();
    await mongoose.connect(uri);
    console.log('Local MongoMemoryServer connected at', uri);
    await seedIfEmpty();
  }
};
