import api from "./client";

const data = (res) => res.data.data;

/** @returns {Promise<{ user: object, accessToken: string }>} */
export const login = (credentials) => api.post("/auth/login", credentials).then(data);

/** @returns {Promise<{ user: object, accessToken: string }>} */
export const register = (details) => api.post("/auth/register", details).then(data);

export const logout = () => api.post("/auth/logout");

export const verifyEmail = (token) => api.post("/auth/verify-email", { token }).then(data);

export const resendVerification = () => api.post("/auth/resend-verification");

export const forgotPassword = (email) =>
  api.post("/auth/forgot-password", { email }).then((res) => res.data.message);

/** @returns {Promise<{ user: object, accessToken: string }>} */
export const resetPassword = (token, password) =>
  api.post("/auth/reset-password", { token, password }).then(data);
