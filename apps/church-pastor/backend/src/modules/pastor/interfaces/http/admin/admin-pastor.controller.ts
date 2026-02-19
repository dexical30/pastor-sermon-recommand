import { AdminGuard } from "@/common/auth/guard";
import { ApiAuth } from "@/infra/swagger/auth-api";
import {
  Body,
  Controller,
  Post,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from "@nestjs/common";
import { FileInterceptor } from "@nestjs/platform-express";
import { ApiConsumes, ApiCreatedResponse, ApiTags } from "@nestjs/swagger";
import { memoryStorage } from "multer";
import { AdminPastorService } from "./admin-pastor.service";
import { AdminCreatePastorRequestDto, AdminPastorResponseDto } from "./dto";

@Controller("admin/pastor")
@ApiTags("Admin - Pastor")
@ApiAuth()
@UseGuards(AdminGuard)
export class AdminPastorController {
  constructor(private readonly adminPastorService: AdminPastorService) {}

  @Post()
  @ApiCreatedResponse({ type: AdminPastorResponseDto })
  @ApiConsumes("multipart/form-data")
  @UseInterceptors(
    FileInterceptor("thumbnail", {
      storage: memoryStorage(),
    })
  )
  create(
    @Body() dto: AdminCreatePastorRequestDto,
    @UploadedFile() thumbnail?: Express.Multer.File
  ): Promise<AdminPastorResponseDto> {
    return this.adminPastorService.create(dto, thumbnail);
  }
}
