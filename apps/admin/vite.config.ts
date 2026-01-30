import tailwindcss from "@tailwindcss/vite";
import { TanStackRouterVite } from "@tanstack/router-plugin/vite";
import react from "@vitejs/plugin-react";
import path from "path";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [
    TanStackRouterVite({ routesDirectory: "src/routes" }),
    react(),
    tailwindcss(),
  ],
  resolve: {
    alias: {
      "@api": path.resolve(__dirname, "./src/api/generated"),
      "@": path.resolve(__dirname, "./src"),
    },
  },
});
