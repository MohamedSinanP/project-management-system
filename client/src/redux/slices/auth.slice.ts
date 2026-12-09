
import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";

import {
  loginApi,
  registerApi,
  logoutApi,
  refreshTokenApi,
} from "../../apis/auth.api";

import { getApiErrorMessage } from "../../apis/api-error";

import type {
  AuthUser,
  LoginRequest,
  RegisterRequest,
} from "../../types/types";

interface AuthState {
  user: AuthUser | null;
  isAuthenticated: boolean;
  isInitialized: boolean;
  status: "idle" | "loading";
}

const initialState: AuthState = {
  user: null,
  isAuthenticated: false,
  isInitialized: false,
  status: "idle",
};

// Register
export const registerUser = createAsyncThunk<
  AuthUser,
  RegisterRequest,
  { rejectValue: string }
>("auth/register", async (payload, { rejectWithValue }) => {
  try {
    const response = await registerApi(payload);
    return response.data.user;
  } catch (error) {
    return rejectWithValue(
      getApiErrorMessage(error, "Registration failed.")
    );
  }
});

// Login
export const loginUser = createAsyncThunk<
  AuthUser,
  LoginRequest,
  { rejectValue: string }
>("auth/login", async (payload, { rejectWithValue }) => {
  try {
    const response = await loginApi(payload);
    return response.data.user;
  } catch (error) {
    return rejectWithValue(
      getApiErrorMessage(error, "Login failed.")
    );
  }
});

// Restore session using the refresh cookie
export const restoreSession = createAsyncThunk<
  AuthUser,
  void,
  { rejectValue: string }
>("auth/restoreSession", async (_, { rejectWithValue }) => {
  try {
    const response = await refreshTokenApi();
    return response.data.user;
  } catch (error) {
    return rejectWithValue(
      getApiErrorMessage(error, "Session expired.")
    );
  }
});

// Logout
export const logoutUser = createAsyncThunk<
  void,
  void,
  { rejectValue: string }
>("auth/logout", async (_, { rejectWithValue }) => {
  try {
    await logoutApi();
  } catch (error) {
    return rejectWithValue(
      getApiErrorMessage(error, "Logout request failed.")
    );
  }
});

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    clearAuth: (state) => {
      state.user = null;
      state.isAuthenticated = false;
    },
  },
  extraReducers: (builder) => {
    builder
      // Register
      .addCase(registerUser.pending, (state) => {
        state.status = "loading";
      })
      .addCase(registerUser.fulfilled, (state, action) => {
        state.user = action.payload;
        state.isAuthenticated = true;
        state.status = "idle";
        state.isInitialized = true;
      })
      .addCase(registerUser.rejected, (state) => {
        state.status = "idle";
      })

      // Login
      .addCase(loginUser.pending, (state) => {
        state.status = "loading";
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.user = action.payload;
        state.isAuthenticated = true;
        state.status = "idle";
        state.isInitialized = true;
      })
      .addCase(loginUser.rejected, (state) => {
        state.status = "idle";
      })

      // Restore session
      .addCase(restoreSession.pending, (state) => {
        state.status = "loading";
      })
      .addCase(restoreSession.fulfilled, (state, action) => {
        state.user = action.payload;
        state.isAuthenticated = true;
        state.isInitialized = true;
        state.status = "idle";
      })
      .addCase(restoreSession.rejected, (state) => {
        state.user = null;
        state.isAuthenticated = false;
        state.isInitialized = true;
        state.status = "idle";
      })

      // Logout
      .addCase(logoutUser.pending, (state) => {
        state.status = "loading";
      })
      .addCase(logoutUser.fulfilled, (state) => {
        state.user = null;
        state.isAuthenticated = false;
        state.status = "idle";
      })
      .addCase(logoutUser.rejected, (state) => {
        // Clear local auth state even if the server request fails.
        state.user = null;
        state.isAuthenticated = false;
        state.status = "idle";
      });
  },
});

export const { clearAuth } = authSlice.actions;

export default authSlice.reducer;
