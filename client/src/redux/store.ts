import { configureStore } from "@reduxjs/toolkit";
import authReducer, { clearAuth } from "./slices/auth.slice";
import { setAuthFailureHandler } from "../apis/axios";

export const store = configureStore({
  reducer: {
    auth: authReducer,
  },
});

// Tell Axios what to do when refreshing authentication fails
setAuthFailureHandler(() => {
  store.dispatch(clearAuth());
});

// Infer types from the store itself
export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;