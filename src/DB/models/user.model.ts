import { HydratedDocument, Model, Schema, model, models } from "mongoose";

export enum UserProvider {
  SYSTEM = "system",
  GOOGLE = "google",
}

export enum UserRole {
  USER = "user",
  ADMIN = "admin",
}

export interface IUser {
  firstName: string;
  lastName: string;
  email: string;
  password?: string;
  phone?: string;
  provider: UserProvider;
  role: UserRole;
  isConfirmed: boolean;
  createdAt: Date;
  updatedAt: Date;
}

// Type يمثل الوثيقة الكاملة القادمة من Mongoose (HydratedDocument)
export type UserDocument = HydratedDocument<IUser>;

const userSchema = new Schema<IUser, Model<IUser>>(
  {
    firstName: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 30,
    },
    lastName: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 30,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
      required: function (this: IUser) {
        return this.provider === UserProvider.SYSTEM;
      },
    },
    phone: {
      type: String,
      trim: true,
    },
    provider: {
      type: String,
      enum: Object.values(UserProvider),
      default: UserProvider.SYSTEM,
    },
    role: {
      type: String,
      enum: Object.values(UserRole),
      default: UserRole.USER,
    },
    isConfirmed: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

export const UserModel: Model<IUser> =
  models.User || model<IUser>("User", userSchema);
