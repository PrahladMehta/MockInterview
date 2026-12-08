import axios from "axios";

const baseURL = import.meta.env.VITE_BASE_URL || "/api";

// The access token lives in memory only. The refresh token is an httpOnly
// cookie the browser sends to /api/auth, so a page reload restores the
// session through refreshSession() without exposing any token to scripts.
let accessToken = null;
let sessionExpiredHandler = () => {};

export const setAccessToken = (token) => {
  accessToken = token;
};

export const setSessionExpiredHandler = (handler) => {
  sessionExpiredHandler = handler;
};

const api = axios.create({
  baseURL,
  withCredentials: true,
  headers: { "Content-Type": "application/json" },
  // Generating questions and scoring an interview can take a while
  timeout: 90_000,
});

api.interceptors.request.use((config) => {
  if (accessToken) config.headers.Authorization = `Bearer ${accessToken}`;
  return config;
});

let refreshPromise = null;

/**
 * Exchange the refresh cookie for a new access token. Concurrent callers share
 * one request. Resolves to { user, accessToken }.
 */
export function refreshSession() {
  refreshPromise ??= axios
    .post(`${baseURL}/auth/refresh`, null, { withCredentials: true, timeout: 15_000 })
    .then((res) => {
      setAccessToken(res.data.data.accessToken);
      return res.data.data;
    })
    .finally(() => {
      refreshPromise = null;
    });
  return refreshPromise;
}

// Requests where a 401 means "wrong credentials", not "token expired"
const NO_RETRY = ["/auth/login", "/auth/register", "/auth/refresh", "/auth/logout"];

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const original = error.config;
    const shouldRefresh =
      error.response?.status === 401 &&
      original &&
      !original._retried &&
      !NO_RETRY.some((url) => original.url?.startsWith(url));

    if (shouldRefresh) {
      original._retried = true;
      try {
        await refreshSession();
        return api(original);
      } catch {
        setAccessToken(null);
        sessionExpiredHandler();
      }
    }
    return Promise.reject(error);
  }
);

/** A message that can be shown to the user for any request error. */
export function getErrorMessage(error, fallback = "Something went wrong. Please try again.") {
  if (error?.response?.data?.message) return error.response.data.message;
  if (error?.code === "ECONNABORTED") return "The request took too long. Please try again.";
  if (error?.request && !error?.response) return "Cannot reach the server. Check your connection.";
  return fallback;
}

export default api;
