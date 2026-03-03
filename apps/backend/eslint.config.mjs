// @ts-check
import { nestConfig } from "@packages/eslint-config/nest";
import { defineConfig } from "eslint/config";

export default defineConfig([
  ...nestConfig,
  {
    rules: {
      "@typescript-eslint/no-unsafe-assignment": "off",
      "@typescript-eslint/no-unsafe-member-access": "off",
    },
  },
]);
