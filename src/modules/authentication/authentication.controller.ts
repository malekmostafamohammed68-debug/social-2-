import { NextFunction, Request, Response, Router } from "express";
import { authenticate } from "../../common/middlewares/auth.middleware";
import { validate } from "../../common/middlewares/validation.middleware";
import { successResponse } from "../../common/responses/success.response";
import { authenticationService } from "./authentication.service";
import {
  confirmEmailSchema,
  gmailAuthSchema,
  IConfirmEmailDto,
  IGmailAuthDto,
  ILoginDto,
  IRefreshTokenDto,
  ISignupDto,
  loginSchema,
  refreshTokenSchema,
  signupSchema,
} from "./authentication.validation";

const router = Router({ strict: true, caseSensitive: true });

router.post(
  "/signup",
  validate({ body: signupSchema }),
  async (
    req: Request<{}, {}, ISignupDto>,
    res: Response,
    next: NextFunction
  ): Promise<Response | void> => {
    try {
      const data = await authenticationService.signup(req.body);
      return successResponse({
        res,
        statusCode: 201,
        message: "User registered successfully. OTP sent to email.",
        data,
      });
    } catch (error) {
      return next(error);
    }
  }
);

router.post(
  "/confirm-email",
  validate({ body: confirmEmailSchema }),
  async (
    req: Request<{}, {}, IConfirmEmailDto>,
    res: Response,
    next: NextFunction
  ): Promise<Response | void> => {
    try {
      const data = await authenticationService.confirmEmail(req.body);
      return successResponse({
        res,
        statusCode: 200,
        message: "Email confirmed successfully",
        data,
      });
    } catch (error) {
      return next(error);
    }
  }
);

router.post(
  "/login",
  validate({ body: loginSchema }),
  async (
    req: Request<{}, {}, ILoginDto>,
    res: Response,
    next: NextFunction
  ): Promise<Response | void> => {
    try {
      const data = await authenticationService.login(req.body);
      return successResponse({
        res,
        statusCode: 200,
        message: "Logged in successfully",
        data,
      });
    } catch (error) {
      return next(error);
    }
  }
);

router.post(
  "/refresh-token",
  validate({ body: refreshTokenSchema }),
  async (
    req: Request<{}, {}, IRefreshTokenDto>,
    res: Response,
    next: NextFunction
  ): Promise<Response | void> => {
    try {
      const data = await authenticationService.refreshToken(req.body.refreshToken);
      return successResponse({
        res,
        statusCode: 200,
        message: "Token refreshed successfully",
        data,
      });
    } catch (error) {
      return next(error);
    }
  }
);

router.post(
  "/logout",
  authenticate,
  async (req: Request, res: Response, next: NextFunction): Promise<Response | void> => {
    try {
      const data = await authenticationService.logout(req.user!.userId, req.token);
      return successResponse({
        res,
        statusCode: 200,
        message: "Logged out successfully",
        data,
      });
    } catch (error) {
      return next(error);
    }
  }
);

router.post(
  "/gmail",
  validate({ body: gmailAuthSchema }),
  async (
    req: Request<{}, {}, IGmailAuthDto>,
    res: Response,
    next: NextFunction
  ): Promise<Response | void> => {
    try {
      const data = await authenticationService.signupWithGoogle(req.body);
      return successResponse({
        res,
        statusCode: 200,
        message: "Google authentication successful",
        data,
      });
    } catch (error) {
      return next(error);
    }
  }
);


export default router;
