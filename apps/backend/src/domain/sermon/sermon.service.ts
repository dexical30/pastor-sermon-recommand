import { PrismaService } from "@/shared/prisma/prisma.service";
import { validatePlainToInstance } from "@/shared/utils/validate-plain-to-instance";
import { Injectable, NotFoundException } from "@nestjs/common";
import { SermonResponseDto } from "./dto/sermon-response.dto";

@Injectable()
export class SermonService {
  constructor(private readonly prisma: PrismaService) {}

  async findById(id: number) {
    const sermon = await this.prisma.sermon.findUnique({ where: { id } });
    if (!sermon) {
      throw new NotFoundException("Sermon not found");
    }

    const pastor = await this.prisma.pastor.findUnique({
      where: { id: sermon.pastorId },
    });
    if (!pastor) {
      throw new NotFoundException("Pastor not found");
    }

    return await validatePlainToInstance(
      {
        id: sermon.id,
        title: sermon.title,
        description: sermon.description,
        pastor: {
          id: pastor.id,
          name: pastor.name,
          thumbnail: pastor.thunbnail,
          description: pastor.description,
        },
      },
      SermonResponseDto
    );
    return this.prisma.sermon.findUnique({ where: { id } });
  }
}
