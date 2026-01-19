// @ts-check
import { nestConfig } from "@packages/eslint-config/nest";
import { defineConfig } from "eslint/config";

export default defineConfig([...nestConfig]);
