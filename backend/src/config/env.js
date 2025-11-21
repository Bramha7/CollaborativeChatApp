import dotenv from 'dotenv';

// Load environment variables once when the application boots
dotenv.config();

export const env = {
  nodeEnv: process.env.NODE_ENV ?? 'development',
  port: process.env.PORT ? Number(process.env.PORT) : 5000,
  mongoUri: process.env.MONGO_URI ?? '',
  jwtSecret: process.env.JWT_SECRET ?? 'change-me',
  jwtExpiry: process.env.JWT_EXPIRES_IN ?? '1d',
  corsOrigins: (process.env.CORS_ORIGINS ?? '').split(',').filter(Boolean),
  aiApiKey: process.env.GEMINI_API_KEY ?? '',
  aiModel: process.env.GEMINI_MODEL ?? 'gemini-2.5-flash',
};

export const isProd = env.nodeEnv === 'production';
export const isTest = env.nodeEnv === 'test';
