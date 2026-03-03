import { PrismaService } from "@/infra/prisma/prisma.service";
import {
  LocalAuthReadResult,
  UserReadPort,
  UserReadResult,
} from "@/modules/auth/ports/user-read.port";
import { Injectable } from "@nestjs/common";

@Injectable()
export class UserReadAdapter implements UserReadPort {
  constructor(private readonly prisma: PrismaService) {}

  async findById(id: number): Promise<UserReadResult | null> {
    const user = await this.prisma.user.findUnique({
      where: { id },
    });

    if (!user) {
      return null;
    }

    return {
      id: user.id,
      nickname: user.nickname,
      role: user.role,
    };
  }

  async findByUsername(username: string): Promise<LocalAuthReadResult | null> {
    const localAuth = await this.prisma.localAuth.findUnique({
      where: { username },
      include: { user: true },
    });

    if (!localAuth) {
      return null;
    }

    return {
      id: localAuth.id,
      username: localAuth.username,
      password: localAuth.password,
      user: {
        id: localAuth.user.id,
        nickname: localAuth.user.nickname,
        role: localAuth.user.role,
      },
    };
  }
}
