import { betterAuth } from "better-auth";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import { dash } from "@better-auth/infra";
import { MongoClient, ObjectId } from "mongodb";

const MONGODB_URI = process.env.MONGODB_URI!;

if (!MONGODB_URI) {
  throw new Error(
    "Please define the MONGODB_URI environment variable inside .env.local",
  );
}

declare global {
  // Cache to avoid creating multiple connections in serverless / fast-reload envs
  var mongoClientCache: MongoClient | undefined;
}

const client =
  global.mongoClientCache ?? (global.mongoClientCache = new MongoClient(MONGODB_URI));

// Exposed so server code that needs to update a user by id outside of a
// session context (e.g. the Stripe webhook) can hit the same "user"
// collection Better Auth manages, without going through session cookies.
export const authDb = client.db("booktalk");

export const auth = betterAuth({
  database: mongodbAdapter(authDb),
  secret: process.env.BETTER_AUTH_SECRET,
  baseURL: process.env.BETTER_AUTH_URL,
  emailAndPassword: {
    enabled: true,
  },
  socialProviders: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID as string,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET as string,
    },
  },
  user: {
    additionalFields: {
      plan: {
        type: "string",
        required: false,
        defaultValue: "free",
        input: false,
      },
      stripeCustomerId: {
        type: "string",
        required: false,
        input: false,
      },
      paymentFailed: {
        type: "boolean",
        required: false,
        defaultValue: false,
        input: false,
      },
    },
  },
  plugins: [dash()],
});

interface UserBillingFields {
  plan?: string;
  stripeCustomerId?: string;
  paymentFailed?: boolean;
}

// Updates plan/billing fields on a user by id, bypassing session context.
// Used by the Stripe webhook, which has no logged-in request to hang off.
export async function updateUserBilling(userId: string, fields: UserBillingFields) {
  await authDb.collection("user").updateOne(
    { _id: new ObjectId(userId) },
    { $set: fields },
  );
}
