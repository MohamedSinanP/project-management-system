import jwt, { JwtPayload } from "jsonwebtoken";
import { createHash } from "crypto";

import { env } from "../config/env";
import { AppError } from "./app-error";

// Token expiration in seconds
const ACCESS_TOKEN_EXPIRY = 15 * 60;
const REFRESH_TOKEN_EXPIRY = 7 * 24 * 60 * 60;

// Define the structure of our JWT payload
interface TokenPayload extends JwtPayload {
  sub: string;
  tokenType: "access" | "refresh";
}

// Generate access and refresh tokens
export const generateTokens = (userId: string) => {
  const accessToken = jwt.sign(
    {
      sub: userId,
      tokenType: "access",
    },
    env.JWT_ACCESS_SECRET,
    {
      expiresIn: ACCESS_TOKEN_EXPIRY,
    }
  );

  const refreshToken = jwt.sign(
    {
      sub: userId,
      tokenType: "refresh",
    },
    env.JWT_REFRESH_SECRET,
    {
      expiresIn: REFRESH_TOKEN_EXPIRY,
    }
  );

  return {
    accessToken,
    refreshToken,
  };
};

// Hash refresh token using SHA-256
export const hashToken = (token: string): string => {
  return createHash("sha256")
    .update(token)
    .digest("hex");
};

// Verify refresh token and return user ID
export const verifyRefreshToken = (token: string): string => {
  try {
    const decoded = jwt.verify(
      token,
      env.JWT_REFRESH_SECRET
    );

    if (
      typeof decoded === "string" ||
      typeof decoded.sub !== "string" ||
      decoded.tokenType !== "refresh"
    ) {
      throw new Error("Invalid token payload");
    }

    return decoded.sub;
  } catch {
    throw new AppError("Invalid or expired refresh token", 401);
  }
};

// Verify access token and return user ID
export const verifyAccessToken = (token: string): string => {
  try {
    const decoded = jwt.verify(
      token,
      env.JWT_ACCESS_SECRET
    );

    if (
      typeof decoded === "string" ||
      typeof decoded.sub !== "string" ||
      decoded.tokenType !== "access"
    ) {
      throw new Error("Invalid token payload");
    }

    return decoded.sub;
  } catch {
    throw new AppError("Invalid or expired access token", 401);
  }
};