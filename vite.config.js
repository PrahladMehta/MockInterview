import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  return {
    plugins: [react()],
    server: {
      // In development the app calls /api on its own origin and Vite forwards
      // it to the backend, so the refresh-token cookie is first-party.
      proxy: {
        "/api": env.VITE_API_PROXY_TARGET || "http://localhost:5000",
      },
    },
    test: {
      environment: "jsdom",
      include: ["src/**/*.test.{js,jsx}"],
    },
  };
});
