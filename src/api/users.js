import api from "./client";

const unwrap = (res) => res.data.data;

export const getMe = () => api.get("/users/me").then(unwrap);

/** Update the name and/or profile fields; fields not sent are kept. */
export const updateMe = (changes) => api.patch("/users/me", changes).then(unwrap);

/**
 * Change the password. Other sessions are signed out; resolves to a new
 * { user, accessToken } for this one.
 */
export const changePassword = (currentPassword, newPassword) =>
  api.patch("/users/me/password", { currentPassword, newPassword }).then(unwrap);
