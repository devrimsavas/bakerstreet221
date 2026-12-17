import { defineConfig } from "vite";

export default defineConfig({
  base: "./",
  publicDir: "../../public",
  build: { outDir: "dist", emptyOutDir: true },
  // In development the online game server runs separately (npm run dev:server on port 3005).
  server: { proxy: { "/ws": { target: "ws://127.0.0.1:3005", ws: true } } },
});
