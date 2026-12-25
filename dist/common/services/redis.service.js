"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.redisService = exports.RedisService = void 0;
const redis_1 = require("redis");
const env_config_1 = require("../config/env.config");
class RedisService {
    client;
    isConnected = false;
    constructor() {
        this.client = (0, redis_1.createClient)({ url: env_config_1.envConfig.redisUrl });
        this.client.on("error", (err) => {
            console.error("Redis Client Error:", err);
        });
    }
    async connect() {
        if (this.isConnected)
            return;
        await this.client.connect();
        this.isConnected = true;
        console.log("Redis connected successfully");
    }
    async set(key, value, ttlSeconds) {
        if (ttlSeconds) {
            await this.client.set(key, value, { EX: ttlSeconds });
        }
        else {
            await this.client.set(key, value);
        }
    }
    async get(key) {
        return this.client.get(key);
    }
    async del(key) {
        return this.client.del(key);
    }
    async exists(key) {
        const count = await this.client.exists(key);
        return count > 0;
    }
}
exports.RedisService = RedisService;
exports.redisService = new RedisService();
