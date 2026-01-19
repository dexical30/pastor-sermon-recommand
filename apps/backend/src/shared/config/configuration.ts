import { envSchema } from "./env.schema";

export default async () => {
  return envSchema.parse({
    rootUrl: process.env.SERVER_URL!,
    port: parseInt(process.env.SERVER_PORT!, 10),
    database: {
      host: process.env.DATABASE_URL,
      port: parseInt(process.env.DATABASE_PORT!, 10),
    },
    auth: {
      rounds: parseInt(process.env.SERVER_PASSWORD_HASH_ROUNDS!, 10),
      jwt: {
        secret: process.env.SERVER_JWT_SECRET!,
        accessTokenExpiresIn: process.env.SERVER_ACCESS_TOKEN_EXPIRES_IN!,
        refreshTokenExpiresIn: process.env.SERVER_REFRESH_TOKEN_EXPIRES_IN!,
      },
    },
    storage: {
      driver: process.env.SERVER_STORAGE_DRIVER!,
      url: process.env.SERVER_STORAGE_URL!,
    },
    redis: {
      host: process.env.DATABASE_REDIS_HOST!,
      port: parseInt(process.env.DATABASE_REDIS_PORT!, 10),
    },
    ai: {
      gemini: {
        apiKey: process.env.SERVER_GEMINI_API_KEY!,
      },
      openai: process.env.SERVER_OPENAI_API_KEY
        ? {
            apiKey: process.env.SERVER_OPENAI_API_KEY,
          }
        : undefined,
    },
    embedding: {
      dbPath: process.env.SERVER_EMBEDDING_DB_PATH,
      model: process.env.SERVER_EMBEDDING_MODEL,
    },
  });
};
