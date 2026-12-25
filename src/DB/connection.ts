import mongoose from "mongoose";
import { envConfig } from "../common/config/env.config";

export const connectDB = async (): Promise<void> => {
  try {
    await mongoose.connect(envConfig.mongoUri);
    console.log("MongoDB connected successfully");
  } catch (error) {
    console.error("MongoDB connection failed:", error);
    process.exit(1);
  }
};
