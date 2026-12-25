import bcrypt from "bcrypt";
import { envConfig } from "../config/env.config";

export const hashValue = async (plainText: string): Promise<string> => {
  return bcrypt.hash(plainText, envConfig.saltRounds);
};

export const compareHash = async (
  plainText: string,
  hashedText: string
): Promise<boolean> => {
  return bcrypt.compare(plainText, hashedText);
};
