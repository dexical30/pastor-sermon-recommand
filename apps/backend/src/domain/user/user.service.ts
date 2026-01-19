import { Injectable, NotFoundException } from "@nestjs/common";
import { CreateUserDto } from "./dto/create-user.dto";
import { UpdateUserDto } from "./dto/update-user.dto";

import { PrismaService } from "@/shared/prisma/prisma.service";
import { BaseUserDto } from "./dto/base-user.dto";
import { validatePlainToInstance } from "@/shared/utils/validate-plain-to-instance";
import { hashPassword } from "./util/password-hash";
import { ConfigService } from "@nestjs/config";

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
        password: hashPassword(createUserDto.password, {
          round: this.configService.get("auth.rounds"),
        }),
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
    const user = await this.prisma.user.findUnique({
      where: { username },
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
}
