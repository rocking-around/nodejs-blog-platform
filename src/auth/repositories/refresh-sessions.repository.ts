import { refreshSessionsCollection } from "../../db/collections.js";
import type { RefreshSession } from "../types/refresh-session.js";

const activeSession = (userId: string, tokenHash: string) => ({
  userId,
  tokenHash,
  expiresAt: { $gt: new Date() },
});

export const refreshSessionsRepository = {
  async create(session: RefreshSession): Promise<void> {
    await refreshSessionsCollection.insertOne(session);
  },

  async rotate(previousHash: string, session: RefreshSession): Promise<boolean> {
    const result = await refreshSessionsCollection.updateOne(
      activeSession(session.userId, previousHash),
      { $set: session },
    );
    return result.modifiedCount === 1;
  },

  async revoke(userId: string, tokenHash: string): Promise<boolean> {
    const result = await refreshSessionsCollection.deleteOne(
      activeSession(userId, tokenHash),
    );
    return result.deletedCount === 1;
  },
};
