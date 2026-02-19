import { Module } from "@nestjs/common";
import { ConfigModule, ConfigService } from "@nestjs/config";
import { JwtModule } from "@nestjs/jwt";
import { PassportModule } from "@nestjs/passport";

import { JwtStrategy } from "@/common/auth/strategy";
import { UserReadAdapter } from "../user/adapters/user-read.adapter";

import { AuthService } from "./application/auth.service";
import { AuthController } from "./interfaces/http/auth.controller";
import { LocalStrategy } from "./interfaces/http/strategy/local.strategy";
import { JwtTokenAdapter } from "./adapters/jwt-token.adapter";
import { BcryptHasherAdapter } from "./adapters/bcrypt-hasher.adapter";
import { TOKEN_PROVIDER_PORT } from "./ports/token-provider.port";
import { PASSWORD_HASHER_PORT } from "./ports/password-hasher.port";
import { USER_READ_PORT } from "./ports/user-read.port";

@Module({
  imports: [
    PassportModule,
    JwtModule.registerAsync({
      imports: [ConfigModule],
      useFactory: (configService: ConfigService) => ({
        secret: configService.get("auth.jwt.secret"),
        signOptions: { expiresIn: "30m" },
      }),
      inject: [ConfigService],
    }),
  ],
  controllers: [AuthController],
  providers: [
    AuthService,
    LocalStrategy,
    JwtStrategy,
    {
      provide: TOKEN_PROVIDER_PORT,
      useClass: JwtTokenAdapter,
    },
    {
      provide: PASSWORD_HASHER_PORT,
      useClass: BcryptHasherAdapter,
    },
    {
      provide: USER_READ_PORT,
      useClass: UserReadAdapter,
    },
  ],
  exports: [AuthService, TOKEN_PROVIDER_PORT, PASSWORD_HASHER_PORT],
})
export class AuthModule {}
