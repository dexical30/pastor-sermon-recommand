// storage.provider.ts
import { Provider } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { EnvSchema, StorageSchema } from "../../common/config/env.schema";
import { LocalStorageService } from "./impl/local-storage.service";

export const StorageProvider: Provider = {
  provide: "StorageService",
  useFactory: (config: ConfigService<EnvSchema>) => {
    const { driver } = config.getOrThrow<StorageSchema>("storage");

    if (driver === "local") {
      return new LocalStorageService(config);
    }

    throw new Error(`Unsupported storage driver: ${driver}`);
  },
  inject: [ConfigService],
};
