import { Controller, Get, Param } from "@nestjs/common";
import { ApiOkResponse } from "@nestjs/swagger";
import { Public } from "../auth/strategy/jwt.guard";
import { SermonResponseDto } from "./dto/sermon-response.dto";
import { SermonService } from "./sermon.service";

@Controller("sermon")
@Public()
export class SermonController {
  constructor(private readonly sermonService: SermonService) {}

  @Get(":id")
  @ApiOkResponse({ type: SermonResponseDto })
  async findOne(@Param("id") id: string) {
    return await this.sermonService.findById(+id);
  }
}
