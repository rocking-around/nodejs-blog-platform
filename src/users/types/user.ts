export type PendingEmailConfirmation = {
  codeHash: string;
  expiresAt: Date;
};

export type User = {
  login: string;
  email: string;
  passwordHash: string;
  createdAt: string;
  pendingEmailConfirmation?: PendingEmailConfirmation;
};
