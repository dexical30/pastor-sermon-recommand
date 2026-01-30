#!/usr/bin/env tsx

import { createClient } from "@hey-api/openapi-ts";

const API_URL = "http://localhost:3000/docs-json";

async function main() {
  console.log("🚀 Fetching OpenAPI spec from:", API_URL);

  try {
    await createClient({
      input: API_URL,
      output: "src/api/generated",
      plugins: [
        "@hey-api/typescript",
        "@hey-api/sdk",
        {
          baseUrl: "https://churchpastor-dev-api.zenithmaker.com",
          name: "@hey-api/client-fetch",
          runtimeConfigPath: "../client.ts",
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
