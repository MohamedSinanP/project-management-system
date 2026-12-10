import bcrypt from "bcrypt";
import { HydratedDocument } from "mongoose";

import { User } from "../../models/user.model";
import { IUser } from "../../types/user.types";
import { AppError } from "../../utils/app-error";

import {
  generateTokens,
  hashToken,
  verifyRefreshToken,
} from "../../utils/jwt";
import { HTTP_STATUS } from "../../config/constant";

// Prepare safe user response
const getPublicUser = (user: HydratedDocument<IUser>) => {
  return {
    id: user._id.toString(),
    name: user.name,
    email: user.email,
    isActive: user.isActive,
    createdAt: user.createdAt,
  };
};

// Save refresh token hash and return authentication data
const issueTokens = async (user: HydratedDocument<IUser>) => {
  const tokens = generateTokens(user._id.toString());

  user.refreshTokenHash = hashToken(tokens.refreshToken);

  await user.save();

  return {
    ...tokens,
    user: getPublicUser(user),
  };
};

// REGISTER
export const register = async (
  name: string,
  email: string,
  password: string
) => {
  try {
    const existingUser = await User.findOne({ email });

    if (existingUser) {
      throw new AppError("Email is already registered", 409);
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const user = await User.create({
      name,
      email,
      password: hashedPassword,
      refreshTokenHash: null,
    });

    return await issueTokens(user);
  } catch (error) {
    // Handle duplicate email race condition
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === 11000
    ) {
      throw new AppError("Email is already registered", HTTP_STATUS.CONFLICT);
    }

    throw error;
  }
};

// LOGIN
export const login = async (
  email: string,
  password: string
) => {
  const user = await User.findOne({ email })
    .select("+password +refreshTokenHash");

  if (!user) {
    throw new AppError("Invalid email or password", HTTP_STATUS.UNAUTHORIZED);
  }

  if (!user.isActive) {
    throw new AppError("Your account is inactive", HTTP_STATUS.FORBIDDEN);
  }

  const isPasswordValid = await bcrypt.compare(
    password,
    user.password
  );

  if (!isPasswordValid) {
    throw new AppError("Invalid email or password", HTTP_STATUS.UNAUTHORIZED);
  }

  return await issueTokens(user);
};

// REFRESH ACCESS AND REFRESH TOKENS
export const refreshToken = async (token?: string) => {
  if (!token) {
    throw new AppError("Refresh token is required", HTTP_STATUS.UNAUTHORIZED);
  }

  const userId = verifyRefreshToken(token);

  const user = await User.findById(userId)
    .select("+refreshTokenHash");

  if (
    !user ||
    !user.isActive ||
    !user.refreshTokenHash ||
    user.refreshTokenHash !== hashToken(token)
  ) {
    throw new AppError("Invalid or expired refresh token", HTTP_STATUS.UNAUTHORIZED);
  }

  // Generate a new pair of tokens
  const tokens = generateTokens(user._id.toString());

  const oldRefreshTokenHash = hashToken(token);
  const newRefreshTokenHash = hashToken(tokens.refreshToken);

  // Atomically replace the previous refresh token hash
  const result = await User.updateOne(
    {
      _id: user._id,
      refreshTokenHash: oldRefreshTokenHash,
    },
    {
      $set: {
        refreshTokenHash: newRefreshTokenHash,
      },
    }
  );

  if (result.modifiedCount !== 1) {
    throw new AppError("Refresh token has already been used", HTTP_STATUS.UNAUTHORIZED);
  }

  return {
    ...tokens,
    user: getPublicUser(user),
  };
};

// LOGOUT
export const logout = async (
  token?: string
): Promise<void> => {
  if (!token) {
    return;
  }

  let userId: string;

  try {
    userId = verifyRefreshToken(token);
  } catch {
    // Invalid or expired token: nothing to invalidate in the database
    return;
  }

  await User.updateOne(
    {
      _id: userId,
      refreshTokenHash: hashToken(token),
    },
    {
      $set: {
        refreshTokenHash: null,
      },
    }
  );
};

export const getAllUsers = async () => {
  const users = await User.find({
    isActive: true,
  })
    .select("_id name email")
    .sort({ name: 1 })
    .lean();

  return users.map((user) => ({
    id: user._id.toString(),
    name: user.name,
    email: user.email,
  }));
};