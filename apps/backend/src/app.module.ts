import { MiddlewareConsumer, Module, NestModule } from "@nestjs/common";
import { APP_GUARD } from "@nestjs/core";
import { JwtAuthGuard } from "./domain/auth/strategy/jwt.guard";
import { DomainModule } from "./domain/domain.module";
import { ConfigModule } from "./shared/config/config.module";
import { LoggerMiddleware } from "./shared/middleware/logger.middleware";
import { PrismaModule } from "./shared/prisma/prisma.module";

@Module({
  imports: [DomainModule, PrismaModule, ConfigModule],
  providers: [
    {
      provide: APP_GUARD,
      useClass: JwtAuthGuard,
    },
  ],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(LoggerMiddleware).forRoutes("*path");
  }
}
