import { createClient, RedisClientType } from "redis";
import { envConfig } from "../config/env.config";

export class RedisService {
  private readonly client: RedisClientType;
  private isConnected = false;

  constructor() {
    this.client = createClient({ url: envConfig.redisUrl });

    this.client.on("error", (err) => {
      console.error("Redis Client Error:", err);
    });
  }

  async connect(): Promise<void> {
    if (this.isConnected) return;
    await this.client.connect();
    this.isConnected = true;
    console.log("Redis connected successfully");
  }

  async set(key: string, value: string, ttlSeconds?: number): Promise<void> {
    if (ttlSeconds) {
      await this.client.set(key, value, { EX: ttlSeconds });
    } else {
      await this.client.set(key, value);
    }
  }

  async get(key: string): Promise<string | null> {
    return this.client.get(key);
  }

  async del(key: string): Promise<number> {
    return this.client.del(key);
  }

  async exists(key: string): Promise<boolean> {
    const count = await this.client.exists(key);
    return count > 0;
  }
}

export const redisService = new RedisService();
