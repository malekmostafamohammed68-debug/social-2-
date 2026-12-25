import { Model } from "mongoose";
import { IUser, UserModel } from "../models/user.model";
import { DatabaseRepository } from "./database.repository";

export class UserRepository extends DatabaseRepository<IUser> {
  constructor(model: Model<IUser> = UserModel) {
    super(model);
  }

  async findByEmail(email: string) {
    return this.findOne({ email: email.toLowerCase().trim() });
  }
}

export const userRepository = new UserRepository();
