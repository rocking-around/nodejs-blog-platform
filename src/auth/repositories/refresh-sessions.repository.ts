import { refreshSessionsCollection } from "../../db/collections.js";
import type { RefreshSession } from "../types/refresh-session.js";

type SessionKey = Pick<RefreshSession, "userId" | "deviceId" | "tokenHash">;
type Rotation = Pick<RefreshSession, "tokenHash" | "lastActiveAt" | "expiresAt">;

const activeSession = ({ userId, deviceId, tokenHash }: SessionKey) => ({
  userId,
  deviceId,
  tokenHash,
  expiresAt: { $gt: new Date() },
});

export const refreshSessionsRepository = {
  async create(session: RefreshSession): Promise<void> {
    await refreshSessionsCollection.insertOne(session);
  },

  async findCurrent(key: SessionKey): Promise<RefreshSession | null> {
    return refreshSessionsCollection.findOne(activeSession(key));
  },

  async rotate(previous: SessionKey, next: Rotation): Promise<boolean> {
    const result = await refreshSessionsCollection.updateOne(
      activeSession(previous),
      { $set: next },
    );
    return result.modifiedCount === 1;
  },

  async revoke(current: SessionKey): Promise<boolean> {
    const result = await refreshSessionsCollection.deleteOne(
      activeSession(current),
    );
    return result.deletedCount === 1;
  },

  async deleteOthers(userId: string, currentDeviceId: string): Promise<void> {
    await refreshSessionsCollection.deleteMany({
      userId,
      deviceId: { $ne: currentDeviceId },
    });
  },

  async findDeviceOwner(deviceId: string): Promise<string | null> {
    const session = await refreshSessionsCollection.findOne(
      { deviceId, expiresAt: { $gt: new Date() } },
      { projection: { userId: 1 } },
    );
    return session?.userId ?? null;
  },

  async deleteDevice(userId: string, deviceId: string): Promise<boolean> {
    const result = await refreshSessionsCollection.deleteOne({
      userId,
      deviceId,
      expiresAt: { $gt: new Date() },
    });
    return result.deletedCount === 1;
  },
};
