import { refreshSessionsCollection } from "../../db/collections.js";

export const refreshSessionsQueryRepository = {
  async listDevices(userId: string) {
    const sessions = await refreshSessionsCollection
      .find({ userId, deviceId: { $exists: true }, expiresAt: { $gt: new Date() } })
      .project<{ deviceId: string; ip: string; title: string; lastActiveAt: Date }>({
        _id: 0,
        deviceId: 1,
        ip: 1,
        title: 1,
        lastActiveAt: 1,
      })
      .toArray();

    return sessions.map(({ deviceId, ip, title, lastActiveAt }) => ({
      deviceId,
      ip,
      title,
      lastActiveDate: lastActiveAt.toISOString(),
    }));
  },
};
