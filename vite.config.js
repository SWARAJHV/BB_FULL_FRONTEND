// vite.config.js
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";   // Tailwind v4 plugin
import path from "node:path";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      "@": path.resolve(process.cwd(), "src"), // so "@/lib/utils" works
    },
  },
  server: {
    port: 5173,
    proxy: {
      "/api": {
        target: "http://localhost:8080",
        changeOrigin: true,
        secure: false,
        // keep /api or strip it depending on your backend routes:
        // - If backend serves at http://localhost:8081/api/*  -> REMOVE rewrite line
        // - If backend serves at http://localhost:8081/*      -> keep rewrite:
        rewrite: p => p.replace(/^\/api/, ""),
      },
    },
  },
});
