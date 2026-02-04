import { client } from "@packages/api/client.gen";

const DEFAULT_BASE_URL = "https://churchpastor-api.zenithmaker.com";

client.setConfig({
  baseUrl: process.env.EXPO_PUBLIC_API_URL ?? DEFAULT_BASE_URL,
});

export { client };
