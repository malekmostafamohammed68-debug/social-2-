"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.compareHash = exports.hashValue = void 0;
const bcrypt_1 = __importDefault(require("bcrypt"));
const env_config_1 = require("../config/env.config");
const hashValue = async (plainText) => {
    return bcrypt_1.default.hash(plainText, env_config_1.envConfig.saltRounds);
};
exports.hashValue = hashValue;
const compareHash = async (plainText, hashedText) => {
    return bcrypt_1.default.compare(plainText, hashedText);
};
exports.compareHash = compareHash;
