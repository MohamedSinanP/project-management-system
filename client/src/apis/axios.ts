
import axios, {
  type InternalAxiosRequestConfig,
} from "axios";

const baseURL = import.meta.env.DEV
  ? import.meta.env.VITE_API_URL
  : "/api";

// Add a retry property to Axios request configuration
declare module "axios" {
  interface InternalAxiosRequestConfig {
    _retry?: boolean;
  }
}

const axiosInstance = axios.create({
  baseURL,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

// This callback will be registered from the Redux store
let onAuthFailure: (() => void) | null = null;

export const setAuthFailureHandler = (
  handler: () => void
) => {
  onAuthFailure = handler;
};

// Prevent multiple simultaneous refresh requests
let refreshPromise: Promise<void> | null = null;

// Use plain axios so the refresh request doesn't trigger
// this same response interceptor
const refreshAccessToken = async (): Promise<void> => {
  await axios.post(
    `${baseURL}/auth/refresh-token`,
    {},
    {
      withCredentials: true,
    }
  );
};

axiosInstance.interceptors.response.use(
  (response) => response,

  async (error) => {
    const originalRequest = error.config as
      | InternalAxiosRequestConfig
      | undefined;

    if (!originalRequest || error.response?.status !== 401) {
      return Promise.reject(error);
    }

    const requestUrl = originalRequest.url ?? "";

    // Don't intercept authentication endpoints
    const excludedUrls = [
      "/auth/login",
      "/auth/register",
      "/auth/logout",
      "/auth/refresh-token",
    ];

    const isExcludedRequest = excludedUrls.some((url) =>
      requestUrl.includes(url)
    );

    if (isExcludedRequest) {
      return Promise.reject(error);
    }

    // If the retried request also returns 401,
    // authentication has failed.
    if (originalRequest._retry) {
      onAuthFailure?.();
      return Promise.reject(error);
    }

    const errorCode = error.response?.data?.code;

    // Refresh only for these two specific cases
    const shouldRefresh = [
      "ACCESS_TOKEN_EXPIRED",
      "ACCESS_TOKEN_MISSING",
    ].includes(errorCode);

    if (!shouldRefresh) {
      if (
        errorCode === "INVALID_ACCESS_TOKEN" ||
        errorCode === "USER_UNAVAILABLE"
      ) {
        onAuthFailure?.();
      }

      return Promise.reject(error);
    }

    originalRequest._retry = true;

    try {
      // Share one refresh request across concurrent API failures
      if (!refreshPromise) {
        refreshPromise = refreshAccessToken();
      }

      await refreshPromise;

      // Retry the original request with the refreshed cookie
      return axiosInstance(originalRequest);
    } catch (refreshError) {
      onAuthFailure?.();
      return Promise.reject(refreshError);
    } finally {
      refreshPromise = null;
    }
  }
);

export default axiosInstance;
