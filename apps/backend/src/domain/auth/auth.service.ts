import { Injectable } from "@nestjs/common";

import { comparePassword } from "@/domain/user/util/password-hash";
import { AuthSchema, EnvSchema } from "@/shared/config/env.schema";
import { PrismaService } from "@/shared/prisma/prisma.service";
import { validatePlainToInstance } from "@/shared/utils/validate-plain-to-instance";
import { ConfigService } from "@nestjs/config";
import { JwtService } from "@nestjs/jwt";
import { BaseUserDto } from "../user/dto/base-user.dto";
import { UserService } from "../user/user.service";
import { RegisterDto } from "./dto/register.dto";

@Injectable()
export class AuthService {
  private readonly authConfig: AuthSchema;

  constructor(
    private readonly userService: UserService,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService<EnvSchema>,
    private readonly prisma: PrismaService
  ) {
    this.authConfig = this.configService.get("auth") as AuthSchema;
  }

  async validateUserWithPassword(username: string, password: string) {
    const localAuth = await this.prisma.localAuth.findUnique({
      where: {
        username,
      },
      include: {
        user: true,
      },
    });

    if (!localAuth) {
      return null;
    }

    const isPasswordValid = comparePassword(password, localAuth.password);

    if (!isPasswordValid) {
      return null;
    }

    return await validatePlainToInstance(localAuth.user, BaseUserDto);
  }

  async login(user: BaseUserDto) {
    const payload = { nickname: user.nickname, sub: user.id };
    return {
      accessToken: this.jwtService.sign(payload, {
        expiresIn: this.authConfig.jwt.accessTokenExpiresIn,
      }),
      refreshToken: this.jwtService.sign(payload, {
        expiresIn: this.authConfig.jwt.refreshTokenExpiresIn,
      }),
    };
  }

  async register(registerDto: RegisterDto) {
    return await this.userService.createLocalAuth(
      registerDto.username,
      registerDto.password
    );
  }
}
