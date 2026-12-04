import react from "@vitejs/plugin-react";
import { defineConfig, loadEnv } from "vite";

export default defineConfig(({ mode }) => {
  const { SALOON_API_TARGET } = loadEnv(mode, process.cwd(), "SALOON_");
  const target = SALOON_API_TARGET || "http://127.0.0.1:8000";
  const proxy = {
    "/api": { target, changeOrigin: true },
    "/sanctum": { target, changeOrigin: true },
    "/storage": { target, changeOrigin: true },
  };

  return {
    plugins: [react()],
    server: { proxy },
    preview: { proxy },
  };
});

