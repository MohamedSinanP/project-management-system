
import axiosInstance from "./axios";

import type {
  RegisterRequest,
  LoginRequest,
  AuthUser,
  UsersResponse,
} from "../types/types";

interface AuthResponse {
  success: boolean;
  message: string;
  data: {
    user: AuthUser;
  };
}

export const registerApi = async (
  payload: RegisterRequest
): Promise<AuthResponse> => {
  const response = await axiosInstance.post<AuthResponse>(
    "/auth/register",
    payload
  );

  return response.data;
};

export const loginApi = async (
  payload: LoginRequest
): Promise<AuthResponse> => {
  const response = await axiosInstance.post<AuthResponse>(
    "/auth/login",
    payload
  );

  return response.data;
};

export const refreshTokenApi = async () => {
  const response = await axiosInstance.post("/auth/refresh-token");

  return response.data;
};

export const logoutApi = async () => {
  const response = await axiosInstance.post("/auth/logout");

  return response.data;
};

export const getAllUsersApi = async (): Promise<UsersResponse> => {
  const response = await axiosInstance.get<UsersResponse>("/auth/users");

  return response.data;
};