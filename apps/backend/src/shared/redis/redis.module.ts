import { Module, Global } from "@nestjs/common";
import Redis from "ioredis";
import { EnvSchema, RedisSchema } from "../config/env.schema";
import { ConfigService } from "@nestjs/config";

@Global()
@Module({
  providers: [
    {
      provide: "REDIS",
      useFactory: (config: ConfigService<EnvSchema>): Redis => {
        const { host, port } = config.getOrThrow<RedisSchema>("redis");
        return new Redis({
          host,
          port,
        });
      },
      inject: [ConfigService],
    },
  ],
  exports: ["REDIS"],
})
export class RedisModule {}
