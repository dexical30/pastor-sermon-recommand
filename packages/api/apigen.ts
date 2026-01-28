#!/usr/bin/env tsx

import { createClient } from "@hey-api/openapi-ts";

const API_URL = "https://churchpastor-dev-api.zenithmaker.com/docs-json";

async function main() {
  console.log("🚀 Fetching OpenAPI spec from:", API_URL);

  try {
    await createClient({
      input: API_URL,
      output: "generated",
      plugins: [
        "@hey-api/typescript",
        "@hey-api/sdk",
        {
          baseUrl: "https://churchpastor-dev-api.zenithmaker.com",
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
