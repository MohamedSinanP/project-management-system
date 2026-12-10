import { Request, Response, NextFunction } from "express";

import * as AuthService from "./auth.service";
import {
  registerSchema,
  loginSchema,
} from "./auth.validation";

import { env } from "../../config/env";
import { HTTP_STATUS } from "../../config/constant";

// Cookie configuration
const isProduction = env.NODE_ENV === "production";

const baseCookieOptions = {
  httpOnly: true,
  secure: isProduction,
  sameSite: isProduction ? "none" as const : "lax" as const,
};

export const setAuthCookies = (
  res: Response,
  accessToken: string,
  refreshToken: string
): void => {
  res.cookie("accessToken", accessToken, {
    ...baseCookieOptions,
    path: "/",
    maxAge: 15 * 60 * 1000,
  });

  res.cookie("refreshToken", refreshToken, {
    ...baseCookieOptions,
    path: "/api/auth",
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });
};

export const clearAuthCookies = (res: Response): void => {
  res.clearCookie("accessToken", {
    ...baseCookieOptions,
    path: "/",
  });

  res.clearCookie("refreshToken", {
    ...baseCookieOptions,
    path: "/api/auth",
  });
};

// Register controller
export const register = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const validation = registerSchema.safeParse(req.body);

    if (!validation.success) {
      res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: validation.error.flatten().fieldErrors,
      });
      return;
    }

    const { name, email, password } = validation.data;

    const result = await AuthService.register(
      name,
      email,
      password
    );

    setAuthCookies(
      res,
      result.accessToken,
      result.refreshToken
    );

    res.status(201).json({
      success: true,
      message: "Registration successful",
      data: {
        user: result.user,
      },
    });
  } catch (error) {
    next(error);
  }
};

// Login controller
export const login = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const validation = loginSchema.safeParse(req.body);

    if (!validation.success) {
      res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: validation.error.flatten().fieldErrors,
      });
      return;
    }

    const { email, password } = validation.data;

    const result = await AuthService.login(email, password);

    setAuthCookies(
      res,
      result.accessToken,
      result.refreshToken
    );

    res.status(HTTP_STATUS.OK).json({
      success: true,
      message: "Login successful",
      data: {
        user: result.user,
      },
    });
  } catch (error) {
    next(error);
  }
};
// Refresh token controller
export const refreshToken = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const token = req.cookies?.refreshToken;

    if (!token) {
      res.status(HTTP_STATUS.UNAUTHORIZED).json({
        success: false,
        message: "Refresh token not provided",
      });
      return;
    }

    const result = await AuthService.refreshToken(token);

    setAuthCookies(
      res,
      result.accessToken,
      result.refreshToken
    );

    res.status(HTTP_STATUS.OK).json({
      success: true,
      message: "Token refreshed successfully",
      data: {
        user: result.user,
      },
    });
  } catch (error) {
    clearAuthCookies(res);
    next(error);
  }
};

// Logout controller
export const logout = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const token = req.cookies?.refreshToken;

    await AuthService.logout(token);

    clearAuthCookies(res);

    res.status(HTTP_STATUS.OK).json({
      success: true,
      message: "Logged out successfully",
    });
  } catch (error) {
    next(error);
  }
};

export const getAllUsers = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const users = await AuthService.getAllUsers();

    res.status(HTTP_STATUS.OK).json({
      success: true,
      message: "Users retrieved successfully",
      data: { users },
    });
  } catch (error) {
    next(error);
  }
};