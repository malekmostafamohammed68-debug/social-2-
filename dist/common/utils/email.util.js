"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.sendEmail = void 0;
const nodemailer_1 = __importDefault(require("nodemailer"));
const env_config_1 = require("../config/env.config");
const transporter = nodemailer_1.default.createTransport({
    service: "gmail",
    auth: {
        user: env_config_1.envConfig.emailUser,
        pass: env_config_1.envConfig.emailPass,
    },
});
const sendEmail = async ({ to, subject, html, }) => {
    await transporter.sendMail({
        from: `"Social App" <${env_config_1.envConfig.emailUser}>`,
        to,
        subject,
        html,
    });
};
exports.sendEmail = sendEmail;
