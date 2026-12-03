import { ObjectId, type WithId } from "mongodb";
import { usersCollection } from "../../db/collections.js";
import type { PendingEmailConfirmation, User } from "../types/user.js";

export const usersRepository = {
  async findById(id: string): Promise<WithId<User> | null> {
    if (!ObjectId.isValid(id)) {
      return null;
    }

    return usersCollection.findOne({ _id: new ObjectId(id) });
  },

  async findByLogin(login: string): Promise<WithId<User> | null> {
    return usersCollection.findOne({ login });
  },

  async findByEmail(email: string): Promise<WithId<User> | null> {
    return usersCollection.findOne({ email });
  },

  async findByLoginOrEmail(loginOrEmail: string): Promise<WithId<User> | null> {
    return usersCollection.findOne({
      $or: [{ login: loginOrEmail }, { email: loginOrEmail }],
    });
  },

  async create(user: User): Promise<string> {
    const result = await usersCollection.insertOne(user);
    return result.insertedId.toString();
  },

  async confirmEmail(codeHash: string): Promise<boolean> {
    const result = await usersCollection.updateOne(
      {
        "pendingEmailConfirmation.codeHash": codeHash,
        "pendingEmailConfirmation.expiresAt": { $gt: new Date() },
      },
      { $unset: { pendingEmailConfirmation: "" } },
    );
    return result.modifiedCount === 1;
  },

  async replaceEmailConfirmation(
    id: ObjectId,
    previousCodeHash: string,
    confirmation: PendingEmailConfirmation,
  ): Promise<boolean> {
    const result = await usersCollection.updateOne(
      { _id: id, "pendingEmailConfirmation.codeHash": previousCodeHash },
      { $set: { pendingEmailConfirmation: confirmation } },
    );
    return result.modifiedCount === 1;
  },

  async delete(id: string): Promise<boolean> {
    if (!ObjectId.isValid(id)) {
      return false;
    }

    const result = await usersCollection.deleteOne({ _id: new ObjectId(id) });
    return result.deletedCount === 1;
  },
};
