import { CurrentUser } from "@/modules/auth/decorators/current-user.decorator";
import { JwtResponseDto } from "@/modules/auth/dto/jwt-user.dto";
import { LoginDto } from "@/modules/auth/dto/login.dto";
import { RegisterDto } from "@/modules/auth/dto/register.dto";
import { Public } from "@/modules/auth/strategy/jwt.guard";
import { LocalAuthGuard } from "@/modules/auth/strategy/local.guard";
import { BaseUserDto } from "@/modules/user/dto/base-user.dto";
import { UserService } from "@/modules/user/user.service";
import { ApiAuth } from "@/shared/swagger/auth-api";
import {
  Body,
  Controller,
  Get,
  Post,
  Req,
  Res,
  UseGuards,
} from "@nestjs/common";
import { ApiBody, ApiOkResponse } from "@nestjs/swagger";
import type { Request } from "express";
import { AuthService } from "./auth.service";

@Controller("auth")
@ApiAuth()
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly userService: UserService
  ) {}

  @Post("login")
  @UseGuards(LocalAuthGuard)
  @ApiOkResponse({ type: JwtResponseDto })
  @ApiBody({ type: LoginDto })
  @Public()
  async login(
    @CurrentUser() user: BaseUserDto,
    @Res({ passthrough: true }) res
  ) {
    const tokens = await this.authService.login(user);

    res.cookie("refreshToken", tokens.refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
    });

    return {
      accessToken: tokens.accessToken,
    };
  }

  @Get("me")
  @ApiOkResponse({ type: BaseUserDto })
  @ApiAuth()
  async me(@CurrentUser() user: BaseUserDto) {
    return await this.userService.findOne(user.id);
  }

  @Post("register")
  @ApiOkResponse({ type: BaseUserDto })
  @Public()
  async register(@Body() registerDto: RegisterDto) {
    return await this.authService.register(registerDto);
  }

  @Post("refresh")
  @ApiOkResponse({ type: JwtResponseDto })
  @Public()
  async refresh(@Req() req: Request, @Res({ passthrough: true }) res) {
    const refreshToken = req.cookies["refreshToken"];

    const tokens = await this.authService.refresh(refreshToken);

    res.cookie("refreshToken", tokens.refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
    });

    return {
      accessToken: tokens.accessToken,
    };
  }
}
