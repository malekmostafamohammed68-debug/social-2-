"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.googleAuthService = exports.GoogleAuthService = void 0;
const google_auth_library_1 = require("google-auth-library");
const env_config_1 = require("../config/env.config");
const app_error_1 = require("../exceptions/app.error");
class GoogleAuthService {
    client;
    constructor() {
        this.client = new google_auth_library_1.OAuth2Client(env_config_1.envConfig.googleClientId);
    }
    async verifyIdToken(idToken) {
        if (!env_config_1.envConfig.googleClientId) {
            throw new app_error_1.UnauthorizedException("GOOGLE_CLIENT_ID is not configured");
        }
        const ticket = await this.client.verifyIdToken({
            idToken,
            audience: env_config_1.envConfig.googleClientId,
        });
        const payload = ticket.getPayload();
        if (!payload || !payload.email) {
            throw new app_error_1.UnauthorizedException("Invalid Google token payload");
        }
        return {
            email: payload.email.toLowerCase().trim(),
            firstName: payload.given_name?.trim() || "Google",
            lastName: payload.family_name?.trim() || "User",
            emailVerified: Boolean(payload.email_verified),
        };
    }
}
exports.GoogleAuthService = GoogleAuthService;
exports.googleAuthService = new GoogleAuthService();
