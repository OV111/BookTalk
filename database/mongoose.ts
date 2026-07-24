import mongoose from "mongoose";

const MONGODB_URI = process.env.MONGODB_URI!;

if (!MONGODB_URI) {
  throw new Error(
    "Please define the MONGODB_URI environment variable inside .env.local",
  );
}

declare global {
  // Cache to avoid creating multiple connections in serverless / fast-reload envs
  var mongooseCache: {
    conn: typeof mongoose | null;
    promise: Promise<typeof mongoose> | null;
  } | undefined;
}

let cached =
  global.mongooseCache ||
  (global.mongooseCache = { conn: null, promise: null });

export const connectToDatabase = async () => {
  // 0 = disconnected, 1 = connected, 2 = connecting
  const ready = mongoose.connection?.readyState ?? 0;

  // If already connected, return the mongoose instance immediately
  if (ready === 1) {
    console.log("✅ connectToDatabase: already connected (readyState=1)");
    cached.conn = mongoose;
    return mongoose;
  }

  // If currently connecting, and we have an existing promise, await it instead of creating a new connection
  if (ready === 2) {
    console.log("⏳ connectToDatabase: mongoose is connecting (readyState=2)");
    if (cached.promise) {
      console.log("⏳ connectToDatabase: awaiting existing cached.promise");
      try {
        await cached.promise;
        cached.conn = mongoose;
        return mongoose;
      } catch (err) {
        // Failed to connect previously — clear cached.promise and rethrow so caller can handle retry/backoff
        console.error("❌ connectToDatabase: existing connection promise rejected", err);
        cached.promise = null;
        cached.conn = null;
        throw err;
      }
    }
    // If mongoose reports connecting but we don't have a cached.promise, fall through and create one.
    console.log("⚠️ connectToDatabase: readyState=2 but no cached.promise — creating new connection promise");
  }

  // If a cached connection object exists (fallback), return it.
  if (cached.conn) {
    console.log("✅ connectToDatabase: returning cached.conn");
    return cached.conn;
  }

  // Create a new connection promise if none exists
  if (!cached.promise) {
    console.log("⏳ connectToDatabase: creating new mongoose.connect promise");

    // Try to extract a database name from the URI (handles both mongodb:// and mongodb+srv://)
    const extractDbName = (uri: string) => {
      try {
        // Remove query string
        const noQuery = uri.split('?')[0];
        // Find the path portion after the host (the first slash after the protocol and optional auth/hosts)
        const protocolSep = noQuery.indexOf('://');
        const startIdx = protocolSep >= 0 ? protocolSep + 3 : 0;
        const firstSlashAfterProtocol = noQuery.indexOf('/', startIdx);
        if (firstSlashAfterProtocol === -1) return null;
        const path = noQuery.substring(firstSlashAfterProtocol + 1);
        if (!path) return null;
        // Path may include replicaSet or options if malformed; take the first segment
        const dbSegment = path.split('/')[0];
        return dbSegment || null;
      } catch (err) {
        return null;
      }
    };

    const resolvedDbName = extractDbName(MONGODB_URI) || 'myappdb';
    if (resolvedDbName === 'myappdb') {
      console.log('ℹ️ connectToDatabase: no DB name found in MONGODB_URI; falling back to "myappdb"');
    } else {
      console.log('ℹ️ connectToDatabase: using DB name from MONGODB_URI ->', resolvedDbName);
    }

    cached.promise = mongoose.connect(MONGODB_URI, {
      // Use the resolved DB name (either parsed from URI or fallback)
      dbName: resolvedDbName,
      bufferCommands: false,
      // Timeouts to fail fast and avoid hanging the server action
      serverSelectionTimeoutMS: 5000, // How long the driver will try to find a server
      socketTimeoutMS: 10000, // How long a single socket operation can take
      connectTimeoutMS: 5000, // How long to wait for the initial connection
    });
  } else {
    console.log("⏳ connectToDatabase: using existing cached.promise");
  }

  try {
    await cached.promise;
    // Save the mongoose instance as the cached connection (use mongoose to preserve connection events/state)
    cached.conn = mongoose;
    console.log("✅ connectToDatabase: MongoDB connected successfully");
    return mongoose;
  } catch (e) {
    // Reset the promise so the next attempt can retry cleanly
    console.error("❌ connectToDatabase: connection failed", e);
    cached.promise = null;
    cached.conn = null;
    throw e;
  }
};
