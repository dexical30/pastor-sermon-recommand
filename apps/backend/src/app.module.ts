import { Module } from "@nestjs/common";
import { DomainModule } from "./domain/domain.module";
import { PrismaModule } from "./shared/prisma/prisma.module";
import { ConfigModule } from "./shared/config/config.module";
import { SqliteModule } from "./shared/sqlite/sqlite.module";
import { APP_GUARD } from "@nestjs/core";
import { JwtAuthGuard } from "./domain/auth/strategy/jwt.guard";

@Module({
  imports: [DomainModule, PrismaModule, ConfigModule, SqliteModule],
  providers: [
    {
      provide: APP_GUARD,
      useClass: JwtAuthGuard,
    },
  ],
})
export class AppModule {}
