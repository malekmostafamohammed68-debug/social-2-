import { OAuth2Client } from "google-auth-library";
import { envConfig } from "../config/env.config";
import { UnauthorizedException } from "../exceptions/app.error";

export interface IGoogleUserInfo {
  email: string;
  firstName: string;
  lastName: string;
  emailVerified: boolean;
}

export class GoogleAuthService {
  private readonly client: OAuth2Client;

  constructor() {
    this.client = new OAuth2Client(envConfig.googleClientId);
  }

  async verifyIdToken(idToken: string): Promise<IGoogleUserInfo> {
    if (!envConfig.googleClientId) {
      throw new UnauthorizedException("GOOGLE_CLIENT_ID is not configured");
    }

    const ticket = await this.client.verifyIdToken({
      idToken,
      audience: envConfig.googleClientId,
    });

    const payload = ticket.getPayload();
    if (!payload || !payload.email) {
      throw new UnauthorizedException("Invalid Google token payload");
    }

    return {
      email: payload.email.toLowerCase().trim(),
      firstName: payload.given_name?.trim() || "Google",
      lastName: payload.family_name?.trim() || "User",
      emailVerified: Boolean(payload.email_verified),
    };
  }
}

export const googleAuthService = new GoogleAuthService();
