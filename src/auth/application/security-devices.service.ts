import { refreshSessionsRepository } from "../repositories/refresh-sessions.repository.js";
import type { RefreshSession } from "../types/refresh-session.js";

export const securityDevicesService = {
  deleteOthers: ({ userId, deviceId }: RefreshSession) =>
    refreshSessionsRepository.deleteOthers(userId, deviceId),

  async deleteDevice(userId: string, deviceId: string) {
    const ownerId = await refreshSessionsRepository.findDeviceOwner(deviceId);
    if (!ownerId) return "notFound";
    if (ownerId !== userId) return "forbidden";

    return (await refreshSessionsRepository.deleteDevice(userId, deviceId))
      ? "deleted"
      : "notFound";
  },
};
