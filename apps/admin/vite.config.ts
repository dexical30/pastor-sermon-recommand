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
      "@": path.resolve(__dirname, "./src"),
    },
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          // node_modules 묶기 (벤더 청크 분리)
          if (id.includes("node_modules")) {
            if (id.includes("@tanstack/")) {
              return "vendor-tanstack";
            }
            if (id.includes("react")) {
              return "vendor-react";
            }
            return "vendor";
          }

          // 페이지(라우트)별 청크 분리
          if (id.includes("/src/routes/sermons/")) return "route-sermons";
          if (id.includes("/src/routes/sermon-jobs/")) return "route-sermon-jobs";
          if (id.includes("/src/routes/users/")) return "route-users";
          if (id.includes("/src/routes/pastors/")) return "route-pastors";
          if (id.includes("/src/routes/search/")) return "route-search";
          if (id.includes("/src/routes/settings")) return "route-settings";
          if (id.includes("/src/routes/profile")) return "route-profile";
          if (id.includes("/src/routes/sign-in")) return "route-sign-in";

          return undefined;
        },
      },
    },
  },
});
