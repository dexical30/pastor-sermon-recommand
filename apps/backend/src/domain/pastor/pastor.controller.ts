import { Controller, Get, Param } from "@nestjs/common";
import { ApiOkResponse } from "@nestjs/swagger";
import { Public } from "../auth/strategy/jwt.guard";
import { PastorResponseDto } from "./dto/pastor-response.dto";
import { PastorService } from "./pastor.service";

@Controller("pastor")
@Public()
export class PastorController {
  constructor(private readonly pastorService: PastorService) {}

  @Get(":id")
  @ApiOkResponse({ type: PastorResponseDto })
  async findOne(@Param("id") id: string) {
    return await this.pastorService.findById(+id);
  }
}
