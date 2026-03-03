import { ExtractJwt, Strategy } from "passport-jwt";
import { PassportStrategy } from "@nestjs/passport";
import { Injectable } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { CurrentUserPayload } from "../decorator/current-user.decorator";

interface JwtPayload {
  sub: number;
  nickname?: string;
  role?: string;
}

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(private readonly configService: ConfigService) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: configService.get("auth.jwt.secret")!,
    });
  }

  async validate(payload: JwtPayload): Promise<CurrentUserPayload> {
    return {
      id: payload.sub,
      nickname: payload.nickname,
      role: payload.role,
    };
  }
}
