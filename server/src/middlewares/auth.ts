
import { Request, Response, NextFunction } from "express";
import jwt, { JwtPayload } from "jsonwebtoken";

import { env } from "../config/env";
import { HTTP_STATUS } from "../config/constant";
import { User } from "../models/user.model";

interface AccessTokenPayload extends JwtPayload {
  sub: string;
  tokenType: "access";
}

export const authenticate = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const accessToken = req.cookies?.accessToken;

    if (!accessToken) {
      res.status(HTTP_STATUS.UNAUTHORIZED).json({
        success: false,
        code: "ACCESS_TOKEN_MISSING",
        message: "Authentication required. Access token missing.",
      });
      return;
    }

    const decoded = jwt.verify(
      accessToken,
      env.JWT_ACCESS_SECRET
    );

    // Validate token payload
    if (
      typeof decoded === "string" ||
      typeof decoded.sub !== "string" ||
      decoded.tokenType !== "access"
    ) {
      res.status(HTTP_STATUS.UNAUTHORIZED).json({
        success: false,
        code: "INVALID_ACCESS_TOKEN",
        message: "Invalid access token.",
      });
      return;
    }

    const payload = decoded as AccessTokenPayload;

    // Check whether the user exists and is active
    const user = await User.findById(payload.sub).select(
      "_id isActive"
    );

    if (!user || !user.isActive) {
      res.status(HTTP_STATUS.UNAUTHORIZED).json({
        success: false,
        code: "USER_UNAVAILABLE",
        message: "User account is unavailable.",
      });
      return;
    }

    req.user = {
      _id: user._id.toString(),
    };

    next();
  } catch (error) {
    if (error instanceof jwt.TokenExpiredError) {
      res.status(HTTP_STATUS.UNAUTHORIZED).json({
        success: false,
        code: "ACCESS_TOKEN_EXPIRED",
        message: "Access token has expired.",
      });
      return;
    }

    if (error instanceof jwt.JsonWebTokenError) {
      res.status(HTTP_STATUS.UNAUTHORIZED).json({
        success: false,
        code: "INVALID_ACCESS_TOKEN",
        message: "Invalid access token.",
      });
      return;
    }

    next(error);
  }
};
