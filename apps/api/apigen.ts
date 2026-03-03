#!/usr/bin/env tsx

import { createClient } from "@hey-api/openapi-ts";
import path from "path";

const OPENAPI_BASE_URL = "http://localhost:3000";

async function main() {
  const swaggerJsonPath = path.join(__dirname, "swagger.json");

  try {
    await createClient({
      input: swaggerJsonPath,
      output: "generated",
      plugins: [
        "@hey-api/typescript",
        "@hey-api/sdk",
        {
          baseUrl: OPENAPI_BASE_URL,
          name: "@hey-api/client-fetch",
        },
      ],
    });

    console.log("✅ API client generated successfully in src/api/");
  } catch (error) {
    console.error("❌ Failed to generate API client:", error);
    process.exit(1);
  }
}

main();
