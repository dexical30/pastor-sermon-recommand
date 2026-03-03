import { MiddlewareConsumer, Module, NestModule } from "@nestjs/common";
import { APP_FILTER, APP_GUARD } from "@nestjs/core";
import { SentryGlobalFilter, SentryModule } from "@sentry/nestjs/setup";
import { JwtAuthGuard } from "./common/auth/guard";
import { ConfigModule } from "./common/config/config.module";
import { DomainExceptionFilter } from "./common/exception";
import { LoggerMiddleware } from "./common/middleware/logger.middleware";
import { PrismaModule } from "./infra/prisma/prisma.module";
import { DomainModule } from "./modules/domain.module";

@Module({
  imports: [DomainModule, PrismaModule, ConfigModule, SentryModule.forRoot()],
  providers: [
    {
      provide: APP_GUARD,
      useClass: JwtAuthGuard,
    },
    {
      provide: APP_FILTER,
      useClass: SentryGlobalFilter,
    },
    {
      provide: APP_FILTER,
      useClass: DomainExceptionFilter,
    },
  ],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(LoggerMiddleware).forRoutes("*path");
  }
}
