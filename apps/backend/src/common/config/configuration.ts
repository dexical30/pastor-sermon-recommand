import { environment } from "@infra/environment";
import { envSchema } from "./env.schema";

export default async () => {
  return envSchema.parse(environment);
};
