import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { CreateUserDto } from "./dto/create-user.dto";
import { UpdateUserDto } from "./dto/update-user.dto";

import { PrismaService } from "@/shared/prisma/prisma.service";
import { validatePlainToInstance } from "@/shared/utils/validate-plain-to-instance";
import { ConfigService } from "@nestjs/config";
import { UserRole } from "@prisma/client";
import { BaseUserDto } from "./dto/base-user.dto";
import { hashPassword } from "./util/password-hash";

@Injectable()
export class UserService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly configService: ConfigService
  ) {}

  async create(createUserDto: CreateUserDto) {
    const createdUser = await this.prisma.user.create({
      data: {
        ...createUserDto.toPrisma(),
      },
    });

    return await validatePlainToInstance(createdUser, BaseUserDto);
  }

  async findAll() {
    return [];
  }

  async findOne(id: number) {
    const user = await this.prisma.user.findUnique({
      where: { id },
    });

    if (!user) {
      throw new NotFoundException("User not found");
    }

    return await validatePlainToInstance(user, BaseUserDto);
  }

  async findOneByUsername(username: string) {
    const user = await this.prisma.user.findFirst({
      where: {
        localAuth: {
          username,
        },
      },
    });

    if (!user) {
      throw new NotFoundException("User not found");
    }

    return await validatePlainToInstance(user, BaseUserDto);
  }

  async update(id: number, updateUserDto: UpdateUserDto) {
    const updatedUser = await this.prisma.user.update({
      where: { id },
      data: updateUserDto.toPrisma(),
    });

    return await validatePlainToInstance(updatedUser, BaseUserDto);
  }

  async remove(id: number) {
    await this.prisma.user.delete({
      where: { id },
    });

    return true;
  }

  async isExistUsername(username: string): Promise<boolean> {
    const localAuth = await this.prisma.localAuth.findFirst({
      where: {
        username,
        user: {
          deletedAt: null,
        },
      },
    });

    return localAuth !== null;
  }

  async createLocalAuth(username: string, password: string) {
    if (await this.isExistUsername(username)) {
      throw new BadRequestException("Username already exists");
    }

    const createdUser = await this.prisma.user.create({
      data: {
        nickname: username,
        localAuth: {
          create: {
            username,
            password: hashPassword(password, {
              round: this.configService.get("auth.rounds"),
            }),
          },
        },
      },
    });

    return await validatePlainToInstance(createdUser, BaseUserDto);
  }

  async createAdmin(username: string, password: string) {
    if (await this.isExistUsername(username)) {
      throw new BadRequestException("Username already exists");
    }

    const user = await this.createLocalAuth(username, password);

    await this.prisma.user.update({
      where: { id: user.id },
      data: { role: UserRole.ADMIN },
    });

    return await validatePlainToInstance(user, BaseUserDto);
  }
}
