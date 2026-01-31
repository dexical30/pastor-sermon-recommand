import {
  Global,
  Inject,
  Module,
  OnModuleDestroy,
  Provider,
} from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import Redis from "ioredis";
import { EnvSchema, RedisSchema } from "../../common/config/env.schema";

const RedisProvider: Provider = {
  provide: "REDIS",
  useFactory: (config: ConfigService<EnvSchema>): Redis => {
    const { host, port } = config.getOrThrow<RedisSchema>("redis");
    return new Redis({
      host,
      port,
    });
  },
  inject: [ConfigService],
};

@Global()
@Module({
  providers: [RedisProvider],
  exports: ["REDIS"],
})
export class RedisModule implements OnModuleDestroy {
  constructor(@Inject("REDIS") private readonly redis: Redis) {}

  async onModuleDestroy() {
    await this.redis.quit();
  }
}
