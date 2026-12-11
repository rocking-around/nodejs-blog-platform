export type RefreshSession = {
  userId: string;
  deviceId: string;
  ip: string;
  title: string;
  lastActiveAt: Date;
  tokenHash: string;
  expiresAt: Date;
};
