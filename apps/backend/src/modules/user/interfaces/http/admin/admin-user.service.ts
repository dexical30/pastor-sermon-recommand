import { Inject, Injectable } from "@nestjs/common";
import { UserRole } from "@prisma/client";
import { plainToInstance } from "class-transformer";
import { UserRepository } from "../../../repository/user.repository";
import {
  UserNotFoundException,
  UsernameAlreadyExistsException,
} from "../../../domain/user.exception";
import type { PasswordHasherPort } from "@/modules/auth/ports/password-hasher.port";
import { PASSWORD_HASHER_PORT } from "@/modules/auth/ports/password-hasher.port";
import {
  AdminCreateUserRequestDto,
  AdminUpdateUserRequestDto,
  AdminUserResponseDto,
} from "./dto";

@Injectable()
export class AdminUserService {
  constructor(
    private readonly userRepository: UserRepository,
    @Inject(PASSWORD_HASHER_PORT)
    private readonly passwordHasher: PasswordHasherPort
  ) {}

  async create(dto: AdminCreateUserRequestDto): Promise<AdminUserResponseDto> {
    const isExists = await this.userRepository.isUsernameExists(dto.username);

    if (isExists) {
      throw new UsernameAlreadyExistsException(dto.username);
    }

    const hashedPassword = this.passwordHasher.hash(dto.password);

    const user = await this.userRepository.createWithLocalAuth({
      nickname: dto.nickname || dto.username,
      username: dto.username,
      hashedPassword,
      role: dto.role || UserRole.USER,
    });

    return this.toResponseDto(user);
  }

  async createAdmin(
    username: string,
    password: string
  ): Promise<AdminUserResponseDto> {
    const isExists = await this.userRepository.isUsernameExists(username);

    if (isExists) {
      throw new UsernameAlreadyExistsException(username);
    }

    const hashedPassword = this.passwordHasher.hash(password);

    const user = await this.userRepository.createWithLocalAuth({
      nickname: username,
      username,
      hashedPassword,
      role: UserRole.ADMIN,
    });

    return this.toResponseDto(user);
  }

  async update(
    id: number,
    dto: AdminUpdateUserRequestDto
  ): Promise<AdminUserResponseDto> {
    const user = await this.userRepository.findById(id);

    if (!user) {
      throw new UserNotFoundException(id);
    }

    const updated = await this.userRepository.update(id, {
      nickname: dto.nickname ? { set: dto.nickname } : undefined,
      role: dto.role ? { set: dto.role } : undefined,
    });

    return this.toResponseDto(updated);
  }

  async remove(id: number): Promise<void> {
    const user = await this.userRepository.findById(id);

    if (!user) {
      throw new UserNotFoundException(id);
    }

    await this.userRepository.delete(id);
  }

  private toResponseDto(user: any): AdminUserResponseDto {
    return plainToInstance(AdminUserResponseDto, {
      id: user.id,
      nickname: user.nickname,
      username: user.localAuth?.username,
      role: user.role,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    });
  }
}
