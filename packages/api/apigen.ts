#!/usr/bin/env tsx

import { createClient } from "@hey-api/openapi-ts";

const DEFAULT_SPEC_URL = "https://churchpastor-dev-api.zenithmaker.com/docs-json";
const DEFAULT_BASE_URL = "https://churchpastor-dev-api.zenithmaker.com";

const OPENAPI_SPEC_URL = process.env.OPENAPI_SPEC_URL ?? DEFAULT_SPEC_URL;
const OPENAPI_BASE_URL = process.env.OPENAPI_BASE_URL ?? DEFAULT_BASE_URL;

async function main() {
  console.log("🚀 Fetching OpenAPI spec from:", OPENAPI_SPEC_URL);

  try {
    await createClient({
      input: OPENAPI_SPEC_URL,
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
