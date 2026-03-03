import { PrismaService } from "@/infra/prisma/prisma.service";
import { Injectable } from "@nestjs/common";
import { Prisma, UserRole } from "@prisma/client";

export interface UserWithLocalAuth {
  id: number;
  nickname: string;
  role: UserRole;
  createdAt: Date;
  updatedAt: Date;
  deletedAt: Date | null;
  localAuth?: {
    username: string;
  } | null;
}

@Injectable()
export class UserRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findById(id: number): Promise<UserWithLocalAuth | null> {
    return this.prisma.user.findUnique({
      where: { id },
      include: { localAuth: { select: { username: true } } },
    });
  }

  async findMany(params: {
    skip?: number;
    take?: number;
    where?: Prisma.UserWhereInput;
    orderBy?: Prisma.UserOrderByWithRelationInput;
  }): Promise<UserWithLocalAuth[]> {
    return this.prisma.user.findMany({
      ...params,
      include: { localAuth: { select: { username: true } } },
    });
  }

  async count(where?: Prisma.UserWhereInput): Promise<number> {
    return this.prisma.user.count({ where });
  }

  async create(data: Prisma.UserCreateInput): Promise<UserWithLocalAuth> {
    return this.prisma.user.create({
      data,
      include: { localAuth: { select: { username: true } } },
    });
  }

  async update(
    id: number,
    data: Prisma.UserUpdateInput
  ): Promise<UserWithLocalAuth> {
    return this.prisma.user.update({
      where: { id },
      data,
      include: { localAuth: { select: { username: true } } },
    });
  }

  async delete(id: number): Promise<void> {
    await this.prisma.user.delete({ where: { id } });
  }

  async isUsernameExists(username: string): Promise<boolean> {
    const localAuth = await this.prisma.localAuth.findFirst({
      where: {
        username,
        user: { deletedAt: null },
      },
    });
    return localAuth !== null;
  }

  async createWithLocalAuth(params: {
    nickname: string;
    username: string;
    hashedPassword: string;
    role?: UserRole;
  }): Promise<UserWithLocalAuth> {
    return this.prisma.user.create({
      data: {
        nickname: params.nickname,
        role: params.role || UserRole.USER,
        localAuth: {
          create: {
            username: params.username,
            password: params.hashedPassword,
          },
        },
      },
      include: { localAuth: { select: { username: true } } },
    });
  }
}
