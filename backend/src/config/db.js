import mongoose from 'mongoose';
import { env } from './env.js';

mongoose.set('strictQuery', true);

export async function connectDatabase() {
  if (!env.mongoUri) {
    throw new Error('MONGO_URI is not set. Please update your backend .env file.');
  }

  try {
    await mongoose.connect(env.mongoUri, {
      autoIndex: !env.nodeEnv || env.nodeEnv === 'development',
    });
    console.log('✅ MongoDB connected');
  } catch (error) {
    console.error('❌ MongoDB connection failed', error);
    throw error;
  }
}
