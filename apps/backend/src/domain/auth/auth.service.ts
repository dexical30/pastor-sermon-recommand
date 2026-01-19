import { Injectable } from "@nestjs/common";

import { comparePassword } from "@/domain/user/util/password-hash";
import { JwtService } from "@nestjs/jwt";
import { UserService } from "../user/user.service";
import { BaseUserDto } from "../user/dto/base-user.dto";
import { ConfigService } from "@nestjs/config";
import { AuthSchema, EnvSchema } from "@/shared/config/env.schema";

@Injectable()
export class AuthService {
  private readonly authConfig: AuthSchema;

  constructor(
    private readonly userService: UserService,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService<EnvSchema>
  ) {
    this.authConfig = this.configService.get("auth") as AuthSchema;
  }

  async validateUserWithPassword(username: string, password: string) {
    const user = await this.userService.findOneByUsername(username);

    const isPasswordValid = comparePassword(password, user.password);

    if (!isPasswordValid) {
      return null;
    }

    return user;
  }

  async login(user: BaseUserDto) {
    const payload = { username: user.username, sub: user.id };
    return {
      accessToken: this.jwtService.sign(payload, {
        expiresIn: this.authConfig.jwt.accessTokenExpiresIn,
      }),
      refreshToken: this.jwtService.sign(payload, {
        expiresIn: this.authConfig.jwt.refreshTokenExpiresIn,
      }),
    };
  }
}
