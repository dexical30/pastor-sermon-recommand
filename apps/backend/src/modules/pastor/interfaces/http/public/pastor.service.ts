import { Injectable } from "@nestjs/common";
import { plainToInstance } from "class-transformer";
import { PastorRepository } from "../../../repository/pastor.repository";
import { PastorNotFoundException } from "../../../domain/pastor.exception";
import { PastorResponseDto, PastorListResponseDto } from "./dto";

@Injectable()
export class PastorService {
  constructor(private readonly pastorRepository: PastorRepository) {}

  async findById(id: number): Promise<PastorResponseDto> {
    const pastor = await this.pastorRepository.findById(id);

    if (!pastor) {
      throw new PastorNotFoundException(id);
    }

    return plainToInstance(PastorResponseDto, {
      id: pastor.id,
      name: pastor.name,
      thumbnail: pastor.thunbnail,
      description: pastor.description,
      sermonCount: 0,
    });
  }

  async findAll(params?: {
    skip?: number;
    take?: number;
  }): Promise<PastorListResponseDto> {
    const take = params?.take || 100;
    const skip = params?.skip || 0;

    const [pastors, total] = await Promise.all([
      this.pastorRepository.findAll({ skip, take }),
      this.pastorRepository.count(),
    ]);

    const totalPages = Math.ceil(total / take);
    const currentPage = Math.floor(skip / take) + 1;

    return {
      items: pastors.map((pastor) =>
        plainToInstance(PastorResponseDto, {
          id: pastor.id,
          name: pastor.name,
          thumbnail: pastor.thunbnail,
          description: pastor.description,
          sermonCount: pastor._count?.sermons ?? 0,
        })
      ),
      meta: {
        total,
        page: currentPage,
        limit: take,
        totalPages,
        currentPage,
        nextPage: currentPage < totalPages ? currentPage + 1 : null,
        previousPage: currentPage > 1 ? currentPage - 1 : null,
        hasNextPage: currentPage < totalPages,
        hasPreviousPage: currentPage > 1,
      },
    };
  }
}
