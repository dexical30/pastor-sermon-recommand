import ms, { StringValue } from "ms";
import { z } from "zod";

const msValue = z.custom<StringValue>((val) => {
  if (val === undefined || val === null || val === "") return false;
  const result = ms(val as StringValue);
  return typeof result === "number" && result > 0;
});

export const databaseSchema = z.object({
  host: z.string(),
  port: z.number().int().positive(),
});

export const redisSchema = z.object({
  host: z.string(),
  port: z.number().int().positive(),
});

export type DatabaseSchema = z.infer<typeof databaseSchema>;
export type RedisSchema = z.infer<typeof redisSchema>;

export const authSchema = z.object({
  rounds: z.number().int().positive(),
  jwt: z.object({
    secret: z.string(),
    accessTokenExpiresIn: msValue,
    refreshTokenExpiresIn: msValue,
  }),
});

export type AuthSchema = z.infer<typeof authSchema>;

export const storageSchema = z.object({
  driver: z.enum(["local", "s3"]),
  url: z.string(),
});

export type StorageSchema = z.infer<typeof storageSchema>;

export const aiSchema = z.object({
  // gemini: z.object({
  //   apiKey: z.string(),
  // }),
  openai: z
    .object({
      apiKey: z.string(),
    })
    .optional(),
});

export type AiSchema = z.infer<typeof aiSchema>;

export const embeddingSchema = z.object({
  dbPath: z.string().optional(),
  model: z.string().optional(),
});

export type EmbeddingSchema = z.infer<typeof embeddingSchema>;

export const googleApiSchema = z.object({
  youtubeApiKey: z.string().optional(),
});

export type GoogleApiSchema = z.infer<typeof googleApiSchema>;

// 전체 환경변수 스키마
export const envSchema = z.object({
  rootUrl: z.string(),
  port: z.number().int().positive(),
  database: databaseSchema,
  redis: redisSchema,
  auth: authSchema,
  storage: storageSchema,
  ai: aiSchema,
  embedding: embeddingSchema.optional(),
  google: googleApiSchema,
});

export type EnvSchema = z.infer<typeof envSchema>;
