import { AuthSchema, EnvSchema } from "@/common/config/env.schema";
import { Injectable } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { JwtService } from "@nestjs/jwt";
import {
  TokenPair,
  TokenPayload,
  TokenProviderPort,
} from "../ports/token-provider.port";

@Injectable()
export class JwtTokenAdapter implements TokenProviderPort {
  private readonly authConfig: AuthSchema;

  constructor(
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService<EnvSchema>
  ) {
    this.authConfig = this.configService.get("auth") as AuthSchema;
  }

  generateAccessToken(payload: TokenPayload): string {
    return this.jwtService.sign(payload, {
      expiresIn: this.authConfig.jwt.accessTokenExpiresIn,
    });
  }

  generateRefreshToken(payload: TokenPayload): string {
    return this.jwtService.sign(payload, {
      expiresIn: this.authConfig.jwt.refreshTokenExpiresIn,
    });
  }

  generateTokenPair(payload: TokenPayload): TokenPair {
    return {
      accessToken: this.generateAccessToken(payload),
      refreshToken: this.generateRefreshToken(payload),
    };
  }

  verifyToken(token: string): TokenPayload {
    return this.jwtService.verify(token, {
      secret: this.authConfig.jwt.secret,
    });
  }
}
