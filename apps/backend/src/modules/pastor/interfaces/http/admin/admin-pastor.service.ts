import { Injectable } from "@nestjs/common";
import { plainToInstance } from "class-transformer";
import { PastorRepository } from "../../../repository/pastor.repository";
import { AdminCreatePastorRequestDto, AdminPastorResponseDto } from "./dto";

@Injectable()
export class AdminPastorService {
  constructor(private readonly pastorRepository: PastorRepository) {}

  async create(
    dto: AdminCreatePastorRequestDto
  ): Promise<AdminPastorResponseDto> {
    const pastor = await this.pastorRepository.create({
      name: dto.name,
      thunbnail: dto.thumbnail,
      description: dto.description,
    });

    return plainToInstance(AdminPastorResponseDto, {
      id: pastor.id,
      name: pastor.name,
      thumbnail: pastor.thunbnail,
      description: pastor.description,
      createdAt: pastor.createdAt,
      updatedAt: pastor.updatedAt,
    });
  }
}
