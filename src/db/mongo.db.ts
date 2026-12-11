import { MongoClient, type Db } from "mongodb";
import { env } from "../core/config/env.js";
import {
  authAttemptsCollection,
  initCollections,
  refreshSessionsCollection,
  usersCollection,
} from "./collections.js";

export let client: MongoClient;
let database: Db | undefined;

export const runDb = async (url: string): Promise<void> => {
  client = new MongoClient(url);
  database = client.db(env.mongoDatabaseName);
  initCollections(database);

  try {
    await client.connect();
    await database.command({ ping: 1 });
    await usersCollection.createIndexes([
      { key: { login: 1 }, unique: true },
      { key: { email: 1 }, unique: true },
      { key: { "pendingEmailConfirmation.codeHash": 1 }, sparse: true },
    ]);
    await refreshSessionsCollection.createIndexes([
      { key: { tokenHash: 1 }, unique: true },
      { key: { deviceId: 1 }, unique: true, sparse: true },
      { key: { userId: 1, expiresAt: 1 } },
      { key: { expiresAt: 1 }, expireAfterSeconds: 0 },
    ]);
    await authAttemptsCollection.createIndexes([
      { key: { ip: 1, route: 1, date: 1 } },
      { key: { date: 1 }, expireAfterSeconds: 60 },
    ]);
    console.log("Connected to MongoDB");
  } catch (error) {
    await client.close();
    database = undefined;
    throw new Error(`MongoDB connection failed: ${String(error)}`);
  }
};

export const stopDb = async (): Promise<void> => {
  if (!client) {
    return;
  }

  await client.close();
  database = undefined;
};

export const pingDb = async (): Promise<void> => {
  if (!database) {
    throw new Error("MongoDB is not connected");
  }

  await database.command({ ping: 1 });
};
