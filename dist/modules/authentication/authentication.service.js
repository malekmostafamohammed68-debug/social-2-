"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.authenticationService = exports.AuthenticationService = void 0;
const node_crypto_1 = __importDefault(require("node:crypto"));
const app_error_1 = require("../../common/exceptions/app.error");
const redis_service_1 = require("../../common/services/redis.service");
const token_service_1 = require("../../common/services/token.service");
const email_util_1 = require("../../common/utils/email.util");
const encryption_util_1 = require("../../common/utils/encryption.util");
const hash_util_1 = require("../../common/utils/hash.util");
const user_repository_1 = require("../../DB/repositories/user.repository");
const google_auth_service_1 = require("../../common/services/google-auth.service");
const user_model_1 = require("../../DB/models/user.model");
class AuthenticationService {
    constructor() { }
    signup = async (data) => {
        const existingUser = await user_repository_1.userRepository.findByEmail(data.email);
        if (existingUser) {
            throw new app_error_1.ConflictException("Email already exists");
        }
        const hashedPassword = await (0, hash_util_1.hashValue)(data.password);
        const encryptedPhone = data.phone ? (0, encryption_util_1.encryptText)(data.phone) : undefined;
        const createdUser = await user_repository_1.userRepository.create({
            firstName: data.firstName,
            lastName: data.lastName,
            email: data.email,
            password: hashedPassword,
            ...(encryptedPhone && { phone: encryptedPhone }),
        });
        const otp = node_crypto_1.default.randomInt(100000, 999999).toString();
        await redis_service_1.redisService.set(`otp:confirm:${data.email}`, otp, 600);
        if (process.env.EMAIL_USER && process.env.EMAIL_PASS) {
            await (0, email_util_1.sendEmail)({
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
    confirmEmail = async (data) => {
        const user = await user_repository_1.userRepository.findByEmail(data.email);
        if (!user) {
            throw new app_error_1.NotFoundException("User not found");
        }
        if (user.isConfirmed) {
            throw new app_error_1.BadRequestException("Email is already confirmed");
        }
        const savedOtp = await redis_service_1.redisService.get(`otp:confirm:${data.email}`);
        if (!savedOtp || savedOtp !== data.otp) {
            throw new app_error_1.BadRequestException("Invalid or expired OTP");
        }
        await user_repository_1.userRepository.updateOne({ _id: user._id }, { $set: { isConfirmed: true } });
        await redis_service_1.redisService.del(`otp:confirm:${data.email}`);
        return { email: user.email, isConfirmed: true };
    };
    login = async (data) => {
        const user = await user_repository_1.userRepository.findByEmail(data.email);
        if (!user || !user.password) {
            throw new app_error_1.UnauthorizedException("Invalid email or password");
        }
        const isPasswordValid = await (0, hash_util_1.compareHash)(data.password, user.password);
        if (!isPasswordValid) {
            throw new app_error_1.UnauthorizedException("Invalid email or password");
        }
        if (!user.isConfirmed) {
            throw new app_error_1.UnauthorizedException("Please confirm your email first");
        }
        const payload = {
            userId: user._id.toString(),
            email: user.email,
            role: user.role,
        };
        const accessToken = token_service_1.tokenService.generateAccessToken(payload);
        const refreshToken = token_service_1.tokenService.generateRefreshToken(payload);
        await redis_service_1.redisService.set(`refresh:${user._id.toString()}`, refreshToken, 7 * 24 * 60 * 60);
        return {
            accessToken,
            refreshToken,
        };
    };
    refreshToken = async (refreshTokenValue) => {
        const decoded = token_service_1.tokenService.verifyRefreshToken(refreshTokenValue);
        const storedToken = await redis_service_1.redisService.get(`refresh:${decoded.userId}`);
        if (!storedToken || storedToken !== refreshTokenValue) {
            throw new app_error_1.UnauthorizedException("Refresh token is invalid or expired");
        }
        const user = await user_repository_1.userRepository.findById(decoded.userId);
        if (!user) {
            throw new app_error_1.NotFoundException("User not found");
        }
        const newPayload = {
            userId: user._id.toString(),
            email: user.email,
            role: user.role,
        };
        const accessToken = token_service_1.tokenService.generateAccessToken(newPayload);
        const newRefreshToken = token_service_1.tokenService.generateRefreshToken(newPayload);
        await redis_service_1.redisService.set(`refresh:${user._id.toString()}`, newRefreshToken, 7 * 24 * 60 * 60);
        return {
            accessToken,
            refreshToken: newRefreshToken,
        };
    };
    logout = async (userId, accessToken) => {
        await redis_service_1.redisService.del(`refresh:${userId}`);
        if (accessToken) {
            await redis_service_1.redisService.set(`blacklist:${accessToken}`, "revoked", 900);
        }
        return { loggedOut: true };
    };
    signupWithGoogle = async (data) => {
        const googleUser = await google_auth_service_1.googleAuthService.verifyIdToken(data.idToken);
        let user = await user_repository_1.userRepository.findByEmail(googleUser.email);
        if (!user) {
            user = await user_repository_1.userRepository.create({
                firstName: googleUser.firstName,
                lastName: googleUser.lastName,
                email: googleUser.email,
                provider: user_model_1.UserProvider.GOOGLE,
                isConfirmed: googleUser.emailVerified || true,
            });
        }
        else if (!user.isConfirmed && googleUser.emailVerified) {
            await user_repository_1.userRepository.updateOne({ _id: user._id }, { $set: { isConfirmed: true } });
            user.isConfirmed = true;
        }
        const payload = {
            userId: user._id.toString(),
            email: user.email,
            role: user.role,
        };
        const accessToken = token_service_1.tokenService.generateAccessToken(payload);
        const refreshToken = token_service_1.tokenService.generateRefreshToken(payload);
        await redis_service_1.redisService.set(`refresh:${user._id.toString()}`, refreshToken, 7 * 24 * 60 * 60);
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
exports.AuthenticationService = AuthenticationService;
exports.authenticationService = new AuthenticationService();
