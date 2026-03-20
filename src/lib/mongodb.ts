import mongoose from "mongoose";

const DEFAULT_URI = "mongodb://localhost:27017/repair_service";

const MONGODB_URI = process.env.MONGODB_URI ?? DEFAULT_URI;

type MongooseCache = {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
};

const globalForMongoose = globalThis as typeof globalThis & {
  __mongooseCache?: MongooseCache;
};

function getCache(): MongooseCache {
  if (!globalForMongoose.__mongooseCache) {
    globalForMongoose.__mongooseCache = { conn: null, promise: null };
  }
  return globalForMongoose.__mongooseCache;
}

/**
 * Підключення до MongoDB з кешуванням з'єднання (патерн для Next.js / serverless).
 */
export async function connectDB(): Promise<typeof mongoose> {
  const cached = getCache();

  if (cached.conn) {
    return cached.conn;
  }

  if (!cached.promise) {
    cached.promise = mongoose.connect(MONGODB_URI, {
      bufferCommands: false,
      maxPoolSize: 10,
    });
  }

  try {
    cached.conn = await cached.promise;
  } catch (error) {
    cached.promise = null;
    cached.conn = null;
    throw error;
  }

  return cached.conn;
}

export { MONGODB_URI };

export default connectDB;
