// app.module.ts
import { EnvSchema, RedisSchema } from "@/common/config/env.schema";
import { BullModule } from "@nestjs/bullmq";
import { Global, Module, Provider } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";

const BullMQProvider: Provider = {
  provide: "BULLMQ",
  useFactory: (config: ConfigService<EnvSchema>): BullModule => {
    const { host, port } = config.getOrThrow<RedisSchema>("redis");
    return BullModule.forRoot({
      connection: {
        host,
        port,
      },
    });
  },
  inject: [ConfigService],
};

@Global()
@Module({
  providers: [BullMQProvider],
  exports: ["BULLMQ"],
})
export class BullMQModule {}
