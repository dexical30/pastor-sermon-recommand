import { BadRequestException, Inject, Injectable } from "@nestjs/common";
import { plainToInstance } from "class-transformer";
import { imageSize } from "image-size";
import { randomUUID } from "crypto";
import { PastorRepository } from "../../../repository/pastor.repository";
import type { StorageService } from "@/infra/storage/storage.interface";
import { AdminCreatePastorRequestDto, AdminPastorResponseDto } from "./dto";

const THUMBNAIL_SIZE = 300;

@Injectable()
export class AdminPastorService {
  constructor(
    private readonly pastorRepository: PastorRepository,
    @Inject("StorageService") private readonly storageService: StorageService
  ) {}

  async create(
    dto: AdminCreatePastorRequestDto,
    thumbnail?: Express.Multer.File
  ): Promise<AdminPastorResponseDto> {
    let thumbnailUrl = "";

    if (thumbnail) {
      if (!thumbnail.mimetype.startsWith("image/")) {
        throw new BadRequestException("이미지 파일만 업로드 가능합니다.");
      }

      const { width, height } = imageSize(thumbnail.buffer);

      if (
        width !== THUMBNAIL_SIZE ||
        height !== THUMBNAIL_SIZE ||
        !width ||
        !height
      ) {
        throw new BadRequestException(
          `썸네일 이미지는 ${THUMBNAIL_SIZE} x ${THUMBNAIL_SIZE} 사이즈여야 합니다.`
        );
      }

      const uploadPath = `pastors/${randomUUID()}`;
      const uploaded = await this.storageService.upload(thumbnail, uploadPath);
      thumbnailUrl = uploaded.url;
    }

    const pastor = await this.pastorRepository.create({
      name: dto.name,
      thunbnail: thumbnailUrl,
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
