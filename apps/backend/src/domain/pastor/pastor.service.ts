import { PrismaService } from "@/shared/prisma/prisma.service";
import { validatePlainToInstance } from "@/shared/utils/validate-plain-to-instance";
import { Injectable, NotFoundException } from "@nestjs/common";
import { PastorResponseDto } from "./dto/pastor-response.dto";

@Injectable()
export class PastorService {
  constructor(private readonly prisma: PrismaService) {}

  async findById(id: number) {
    const pastor = await this.prisma.pastor.findUnique({ where: { id } });
    if (!pastor) {
      throw new NotFoundException("Pastor not found");
    }
    return await validatePlainToInstance(
      {
        id: pastor.id,
        name: pastor.name,
        thumbnail: pastor.thunbnail,
        description: pastor.description,
      },
      PastorResponseDto
    );
  }
}
