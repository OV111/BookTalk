import mongoose from "mongoose";

const MONGODB_URI = process.env.MONGODB_URI!;

if (!MONGODB_URI) {
  throw new Error(
    "Please define the MONGODB_URI environment variable inside .env.local",
  );
}

declare global {
  // Cache to avoid creating multiple connections in serverless / fast-reload envs
  var mongooseCache:
    | {
        conn: typeof mongoose | null;
        promise: Promise<typeof mongoose> | null;
      }
    | undefined;
}

const cached =
  global.mongooseCache ||
  (global.mongooseCache = { conn: null, promise: null });

export const connectToDatabase = async () => {
  if (cached.conn) {
    return cached.conn;
  }

  if (!cached.promise) {
    cached.promise = mongoose.connect(MONGODB_URI, {
      dbName: "booktalk",
      bufferCommands: false,
      serverSelectionTimeoutMS: 5000,
      socketTimeoutMS: 10000,
      connectTimeoutMS: 5000,
    });
  }

  try {
    cached.conn = await cached.promise;
    console.log(
      "✅ connectToDatabase: connected to database ->",
      cached.conn.connection.name,
    );
    return cached.conn;
  } catch (e) {
    cached.promise = null;
    console.error("❌ connectToDatabase: connection failed", e);
    throw e;
  }
};
