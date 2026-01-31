import { Inject, Injectable } from "@nestjs/common";
import { InvalidCredentialsException } from "@/common/exception";
import type {
  TokenProviderPort,
  TokenPair,
} from "../ports/token-provider.port";
import { TOKEN_PROVIDER_PORT } from "../ports/token-provider.port";
import type { PasswordHasherPort } from "../ports/password-hasher.port";
import { PASSWORD_HASHER_PORT } from "../ports/password-hasher.port";
import type { UserReadPort, UserReadResult } from "../ports/user-read.port";
import { USER_READ_PORT } from "../ports/user-read.port";

@Injectable()
export class AuthService {
  constructor(
    @Inject(TOKEN_PROVIDER_PORT)
    private readonly tokenProvider: TokenProviderPort,
    @Inject(PASSWORD_HASHER_PORT)
    private readonly passwordHasher: PasswordHasherPort,
    @Inject(USER_READ_PORT)
    private readonly userReadPort: UserReadPort
  ) {}

  async validateUserWithPassword(
    username: string,
    password: string
  ): Promise<UserReadResult | null> {
    const localAuth = await this.userReadPort.findByUsername(username);

    if (!localAuth) {
      return null;
    }

    const isPasswordValid = this.passwordHasher.compare(
      password,
      localAuth.password
    );

    if (!isPasswordValid) {
      return null;
    }

    return localAuth.user;
  }

  async login(user: UserReadResult): Promise<TokenPair> {
    const payload = {
      sub: user.id,
      nickname: user.nickname,
      role: user.role,
    };

    return this.tokenProvider.generateTokenPair(payload);
  }

  async refresh(refreshToken: string): Promise<TokenPair> {
    try {
      const decoded = this.tokenProvider.verifyToken(refreshToken);
      const user = await this.userReadPort.findById(decoded.sub);

      if (!user) {
        throw new InvalidCredentialsException();
      }

      return this.login(user);
    } catch {
      throw new InvalidCredentialsException();
    }
  }
}
