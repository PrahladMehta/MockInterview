import axios, { AxiosError } from "axios";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import api, {
  getErrorMessage,
  refreshSession,
  setAccessToken,
  setSessionExpiredHandler,
} from "./client";

// Replace the network: `api` uses its own adapter, refreshSession() uses axios' default one.
const reply = (config, status, data) => {
  const response = { status, data, headers: {}, config, statusText: String(status) };
  if (status >= 400) {
    return Promise.reject(
      new AxiosError(`HTTP ${status}`, "ERR_BAD_REQUEST", config, null, response)
    );
  }
  return Promise.resolve(response);
};

let apiAdapter;
let refreshAdapter;
const originalApiAdapter = api.defaults.adapter;
const originalDefaultAdapter = axios.defaults.adapter;

beforeEach(() => {
  apiAdapter = vi.fn();
  refreshAdapter = vi.fn();
  api.defaults.adapter = apiAdapter;
  axios.defaults.adapter = refreshAdapter;
  setAccessToken("old-token");
  setSessionExpiredHandler(() => {});
});

afterEach(() => {
  api.defaults.adapter = originalApiAdapter;
  axios.defaults.adapter = originalDefaultAdapter;
  setAccessToken(null);
});

const authHeader = (config) =>
  config.headers.Authorization ?? config.headers.get?.("Authorization");

describe("api client", () => {
  it("sends the access token", async () => {
    apiAdapter.mockImplementation((config) => reply(config, 200, { ok: true }));
    await api.get("/interviews");
    expect(authHeader(apiAdapter.mock.calls[0][0])).toBe("Bearer old-token");
  });

  it("refreshes an expired token once and retries the request", async () => {
    apiAdapter.mockImplementation((config) =>
      authHeader(config) === "Bearer new-token"
        ? reply(config, 200, { data: "fresh" })
        : reply(config, 401, { message: "Session expired" })
    );
    refreshAdapter.mockImplementation((config) =>
      reply(config, 200, { data: { accessToken: "new-token", user: { name: "A" } } })
    );

    const res = await api.get("/interviews");

    expect(res.data).toEqual({ data: "fresh" });
    expect(refreshAdapter).toHaveBeenCalledTimes(1);
    expect(apiAdapter).toHaveBeenCalledTimes(2);
  });

  it("shares one refresh between concurrent requests", async () => {
    apiAdapter.mockImplementation((config) =>
      authHeader(config) === "Bearer new-token" ? reply(config, 200, {}) : reply(config, 401, {})
    );
    refreshAdapter.mockImplementation(
      (config) =>
        new Promise((resolve) =>
          setTimeout(() => resolve(reply(config, 200, { data: { accessToken: "new-token" } })), 10)
        )
    );

    await Promise.all([api.get("/a"), api.get("/b"), api.get("/c")]);
    expect(refreshAdapter).toHaveBeenCalledTimes(1);
  });

  it("ends the session when the refresh fails", async () => {
    const expired = vi.fn();
    setSessionExpiredHandler(expired);
    apiAdapter.mockImplementation((config) => reply(config, 401, { message: "Not authorized" }));
    refreshAdapter.mockImplementation((config) => reply(config, 401, { message: "Not signed in" }));

    await expect(api.get("/interviews")).rejects.toMatchObject({ response: { status: 401 } });
    expect(expired).toHaveBeenCalledTimes(1);
  });

  it("does not try to refresh after a failed login", async () => {
    apiAdapter.mockImplementation((config) =>
      reply(config, 401, { message: "Invalid email or password" })
    );
    await expect(api.post("/auth/login", {})).rejects.toBeTruthy();
    expect(refreshAdapter).not.toHaveBeenCalled();
  });

  it("refreshSession stores the new token", async () => {
    refreshAdapter.mockImplementation((config) =>
      reply(config, 200, { data: { accessToken: "t2", user: { name: "B" } } })
    );
    await expect(refreshSession()).resolves.toEqual({ accessToken: "t2", user: { name: "B" } });
    apiAdapter.mockImplementation((config) => reply(config, 200, {}));
    await api.get("/x");
    expect(authHeader(apiAdapter.mock.calls[0][0])).toBe("Bearer t2");
  });
});

describe("getErrorMessage", () => {
  it("prefers the server's message", () => {
    expect(getErrorMessage({ response: { data: { message: "Email taken" } } })).toBe("Email taken");
  });

  it("explains timeouts and network failures", () => {
    expect(getErrorMessage({ code: "ECONNABORTED" })).toMatch(/too long/);
    expect(getErrorMessage({ request: {} })).toMatch(/Cannot reach the server/);
    expect(getErrorMessage(new Error("x"))).toMatch(/Something went wrong/);
  });
});
