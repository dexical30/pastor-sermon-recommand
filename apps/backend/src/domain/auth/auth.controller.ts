import { ApiAuth } from "@/shared/swagger/auth-api";
import { Body, Controller, Get, Post, UseGuards } from "@nestjs/common";
import { ApiBody, ApiOkResponse } from "@nestjs/swagger";
import { BaseUserDto } from "../user/dto/base-user.dto";
import { UserService } from "../user/user.service";
import { AuthService } from "./auth.service";
import { CurrentUser } from "./decorators/current-user.decorator";
import { JwtResponseDto } from "./dto/jwt-user.dto";
import { LoginDto } from "./dto/login.dto";
import { RegisterDto } from "./dto/register.dto";
import { Public } from "./strategy/jwt.guard";
import { LocalAuthGuard } from "./strategy/local.guard";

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

  @Post("register")
  @ApiOkResponse({ type: BaseUserDto })
  @ApiAuth()
  async register(@Body() registerDto: RegisterDto) {
    return await this.authService.register(registerDto);
  }
}
