import {
  OffsetPaginationMeta,
  OffsetPaginationResult,
} from "@/common/pagination/offset-pagination.dto";
import { Injectable } from "@nestjs/common";
import { plainToInstance } from "class-transformer";
import { UserNotFoundException } from "../../../domain/user.exception";
import { UserRepository } from "../../../repository/user.repository";
import {
  QueryUserListRequestDto,
  UpdateUserRequestDto,
  UserListResponseDto,
  UserResponseDto,
} from "./dto";

@Injectable()
export class UserService {
  constructor(private readonly userRepository: UserRepository) {}

  async findAll(query: QueryUserListRequestDto): Promise<UserListResponseDto> {
    const [users, total] = await Promise.all([
      this.userRepository.findMany({
        skip: (query.page - 1) * query.limit,
        take: query.limit,
        orderBy: { createdAt: "desc" },
      }),
      this.userRepository.count(),
    ]);

    const totalPages = Math.ceil(total / query.limit);
    const meta = plainToInstance(OffsetPaginationMeta, {
      total,
      page: query.page,
      limit: query.limit,
      totalPages,
      currentPage: query.page,
      nextPage: query.page < totalPages ? query.page + 1 : null,
      previousPage: query.page > 1 ? query.page - 1 : null,
      hasNextPage: query.page < totalPages,
      hasPreviousPage: query.page > 1,
    });

    return plainToInstance(OffsetPaginationResult, {
      items: users.map((user) => this.toResponseDto(user)),
      meta,
    }) as UserListResponseDto;
  }

  async findOne(id: number): Promise<UserResponseDto> {
    const user = await this.userRepository.findById(id);

    if (!user) {
      throw new UserNotFoundException(id);
    }

    return this.toResponseDto(user);
  }

  async update(
    id: number,
    dto: UpdateUserRequestDto
  ): Promise<UserResponseDto> {
    const user = await this.userRepository.findById(id);

    if (!user) {
      throw new UserNotFoundException(id);
    }

    const updated = await this.userRepository.update(id, {
      nickname: dto.nickname ? { set: dto.nickname } : undefined,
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

  private toResponseDto(user: any): UserResponseDto {
    return plainToInstance(UserResponseDto, {
      id: user.id,
      nickname: user.nickname,
      role: user.role,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    });
  }
}
