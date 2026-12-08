import { createContext } from "react";

/**
 * @typedef {object} AuthValue
 * @property {object|null} user
 * @property {"loading"|"authenticated"|"guest"} status
 * @property {(credentials: object) => Promise<void>} login
 * @property {(details: object) => Promise<void>} register
 * @property {() => Promise<void>} logout
 * @property {(session: { user: object, accessToken: string }) => void} startSession
 * @property {(user: object) => void} setUser
 */

/** @type {import("react").Context<AuthValue|null>} */
export const AuthContext = createContext(null);
