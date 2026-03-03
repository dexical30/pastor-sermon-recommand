import "dotenv/config";

export const environment = {
  rootUrl: process.env.SERVER_URL,
  port: parseInt(process.env.SERVER_PORT ?? "3000", 10),
  database: {
    host: process.env.DATABASE_URL,
    port: parseInt(process.env.DATABASE_PORT ?? "5432", 10),
  },
  auth: {
    rounds: parseInt(process.env.SERVER_PASSWORD_HASH_ROUNDS ?? "10", 10),
    jwt: {
      secret: process.env.SERVER_JWT_SECRET,
      accessTokenExpiresIn: process.env.SERVER_ACCESS_TOKEN_EXPIRES_IN,
      refreshTokenExpiresIn: process.env.SERVER_REFRESH_TOKEN_EXPIRES_IN,
    },
  },
  storage: {
    driver: process.env.SERVER_STORAGE_DRIVER,
    url: process.env.SERVER_STORAGE_URL,
  },
  redis: {
    host: process.env.DATABASE_REDIS_HOST,
    port: parseInt(process.env.DATABASE_REDIS_PORT ?? "6379", 10),
  },
  ai: {
    openai: {
      apiKey: process.env.OPEN_API_KEY,
    },
  },
  sentry: {
    dsn: process.env.SERVER_SENTRY_DSN,
  },
  google: {
    youtubeApiKey: process.env.SERVER_YOUTUBE_API_KEY,
  },
};
