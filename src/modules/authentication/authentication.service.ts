import crypto from "node:crypto";
import {
  BadRequestException,
  ConflictException,
  NotFoundException,
  UnauthorizedException,
} from "../../common/exceptions/app.error";
import { redisService } from "../../common/services/redis.service";
import { tokenService } from "../../common/services/token.service";
import { sendEmail } from "../../common/utils/email.util";
import { encryptText } from "../../common/utils/encryption.util";
import { compareHash, hashValue } from "../../common/utils/hash.util";
import { userRepository } from "../../DB/repositories/user.repository";
import {
  IConfirmEmailDto,
  IGmailAuthDto,
  ILoginDto,
  ISignupDto,
} from "./authentication.validation";
import { googleAuthService } from "../../common/services/google-auth.service";
import { UserProvider } from "../../DB/models/user.model";

export class AuthenticationService {
  constructor() {}

  signup = async (data: ISignupDto) => {
    const existingUser = await userRepository.findByEmail(data.email);
    if (existingUser) {
      throw new ConflictException("Email already exists");
    }

    const hashedPassword = await hashValue(data.password);
    const encryptedPhone = data.phone ? encryptText(data.phone) : undefined;

    const createdUser = await userRepository.create({
      firstName: data.firstName,
      lastName: data.lastName,
      email: data.email,
      password: hashedPassword,
      ...(encryptedPhone && { phone: encryptedPhone }),
    });

    const otp = crypto.randomInt(100000, 999999).toString();
    await redisService.set(`otp:confirm:${data.email}`, otp, 600); // 10 دقائق

    if (process.env.EMAIL_USER && process.env.EMAIL_PASS) {
      await sendEmail({
        to: data.email,
        subject: "Confirm Your Email - Social App",
        html: `<h2>Welcome ${data.firstName}!</h2><p>Your verification code is: <b>${otp}</b></p><p>Valid for 10 minutes.</p>`,
      });
    }

    return {
      id: createdUser._id,
      firstName: createdUser.firstName,
      lastName: createdUser.lastName,
      email: createdUser.email,
      isConfirmed: createdUser.isConfirmed,
      ...(process.env.NODE_ENV !== "production" && { devOtp: otp }),
    };
  };

  confirmEmail = async (data: IConfirmEmailDto) => {
    const user = await userRepository.findByEmail(data.email);
    if (!user) {
      throw new NotFoundException("User not found");
    }

    if (user.isConfirmed) {
      throw new BadRequestException("Email is already confirmed");
    }

    const savedOtp = await redisService.get(`otp:confirm:${data.email}`);
    if (!savedOtp || savedOtp !== data.otp) {
      throw new BadRequestException("Invalid or expired OTP");
    }

    await userRepository.updateOne(
      { _id: user._id },
      { $set: { isConfirmed: true } }
    );
    await redisService.del(`otp:confirm:${data.email}`);

    return { email: user.email, isConfirmed: true };
  };

  login = async (data: ILoginDto) => {
    const user = await userRepository.findByEmail(data.email);
    if (!user || !user.password) {
      throw new UnauthorizedException("Invalid email or password");
    }

    const isPasswordValid = await compareHash(data.password, user.password);
    if (!isPasswordValid) {
      throw new UnauthorizedException("Invalid email or password");
    }

    if (!user.isConfirmed) {
      throw new UnauthorizedException("Please confirm your email first");
    }

    const payload = {
      userId: user._id.toString(),
      email: user.email,
      role: user.role,
    };

    const accessToken = tokenService.generateAccessToken(payload);
    const refreshToken = tokenService.generateRefreshToken(payload);

    await redisService.set(
      `refresh:${user._id.toString()}`,
      refreshToken,
      7 * 24 * 60 * 60
    );

    return {
      accessToken,
      refreshToken,
    };
  };

  refreshToken = async (refreshTokenValue: string) => {
    const decoded = tokenService.verifyRefreshToken(refreshTokenValue);
    const storedToken = await redisService.get(`refresh:${decoded.userId}`);

    if (!storedToken || storedToken !== refreshTokenValue) {
      throw new UnauthorizedException("Refresh token is invalid or expired");
    }

    const user = await userRepository.findById(decoded.userId);
    if (!user) {
      throw new NotFoundException("User not found");
    }

    const newPayload = {
      userId: user._id.toString(),
      email: user.email,
      role: user.role,
    };

    const accessToken = tokenService.generateAccessToken(newPayload);
    const newRefreshToken = tokenService.generateRefreshToken(newPayload);

    await redisService.set(
      `refresh:${user._id.toString()}`,
      newRefreshToken,
      7 * 24 * 60 * 60
    );

    return {
      accessToken,
      refreshToken: newRefreshToken,
    };
  };

  logout = async (userId: string, accessToken?: string) => {
    await redisService.del(`refresh:${userId}`);
    if (accessToken) {
      await redisService.set(`blacklist:${accessToken}`, "revoked", 900); // 15 دقيقة
    }
    return { loggedOut: true };
  };

  signupWithGoogle = async (data: IGmailAuthDto) => {
    const googleUser = await googleAuthService.verifyIdToken(data.idToken);

    let user = await userRepository.findByEmail(googleUser.email);

    if (!user) {
      user = await userRepository.create({
        firstName: googleUser.firstName,
        lastName: googleUser.lastName,
        email: googleUser.email,
        provider: UserProvider.GOOGLE,
        isConfirmed: googleUser.emailVerified || true,
      });
    } else if (!user.isConfirmed && googleUser.emailVerified) {
      await userRepository.updateOne(
        { _id: user._id },
        { $set: { isConfirmed: true } }
      );
      user.isConfirmed = true;
    }

    const payload = {
      userId: user._id.toString(),
      email: user.email,
      role: user.role,
    };

    const accessToken = tokenService.generateAccessToken(payload);
    const refreshToken = tokenService.generateRefreshToken(payload);

    await redisService.set(
      `refresh:${user._id.toString()}`,
      refreshToken,
      7 * 24 * 60 * 60
    );

    return {
      user: {
        id: user._id,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        provider: user.provider,
        isConfirmed: user.isConfirmed,
      },
      accessToken,
      refreshToken,
    };
  };
}

export const authenticationService = new AuthenticationService();
