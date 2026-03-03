import type { CurrentUserPayload } from "@/common/auth/decorator";
import { CurrentUser } from "@/common/auth/decorator";
import { Public } from "@/common/auth/guard";
import { ApiAuth } from "@/infra/swagger/auth-api";
import { Controller, Get, Post, Req, Res, UseGuards } from "@nestjs/common";
import { ApiBody, ApiOkResponse, ApiTags } from "@nestjs/swagger";
import type { Request, Response } from "express";
import { AuthService } from "../../application/auth.service";
import type { UserReadResult } from "../../ports/user-read.port";
import { LoginRequestDto, LoginResponseDto } from "./dto";
import { LocalAuthGuard } from "./strategy/local.guard";

@Controller("auth")
@ApiTags("Auth")
@ApiAuth()
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post("login")
  @UseGuards(LocalAuthGuard)
  @ApiOkResponse({ type: LoginResponseDto })
  @ApiBody({ type: LoginRequestDto })
  @Public()
  async login(
    @CurrentUser() user: UserReadResult,
    @Res({ passthrough: true }) res: Response
  ): Promise<LoginResponseDto> {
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
  @ApiOkResponse({ description: "Current user information" })
  async me(@CurrentUser() user: CurrentUserPayload) {
    return user;
  }

  @Post("refresh")
  @ApiOkResponse({ type: LoginResponseDto })
  @Public()
  async refresh(
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response
  ): Promise<LoginResponseDto> {
    const refreshToken = req.cookies?.["refreshToken"];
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
