import { Controller, Post, UseGuards, Request, Get } from "@nestjs/common";
import { AuthService } from "./auth.service";
import { LocalAuthGuard } from "./strategy/local.guard";
import { CurrentUser } from "./decorators/current-user.decorator";
import { BaseUserDto } from "../user/dto/base-user.dto";
import { ApiBody, ApiOkResponse } from "@nestjs/swagger";
import { JwtResponseDto } from "./dto/jwt-user.dto";
import { LoginDto } from "./dto/login.dto";
import { Public } from "./strategy/jwt.guard";
import { ApiAuth } from "@/shared/swagger/auth-api";
import { UserService } from "../user/user.service";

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
  async login(@CurrentUser() user: BaseUserDto) {
    return this.authService.login(user);
  }

  @Get("me")
  @ApiOkResponse({ type: BaseUserDto })
  @ApiAuth()
  async me(@CurrentUser() user: BaseUserDto) {
    return await this.userService.findOne(user.id);
  }
}
