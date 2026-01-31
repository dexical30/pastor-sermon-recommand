import { ApiAuth } from "@/infra/swagger/auth-api";
import { Controller, Get, Param, ParseIntPipe } from "@nestjs/common";
import { ApiNotFoundResponse, ApiOkResponse, ApiTags } from "@nestjs/swagger";
import { PastorListResponseDto, PastorResponseDto } from "./dto";
import { PastorService } from "./pastor.service";

@Controller("pastor")
@ApiTags("Pastor")
@ApiAuth()
export class PastorController {
  constructor(private readonly pastorService: PastorService) {}

  @Get()
  @ApiOkResponse({ type: PastorListResponseDto })
  findAll(): Promise<PastorListResponseDto> {
    return this.pastorService.findAll();
  }

  @Get(":id")
  @ApiOkResponse({ type: PastorResponseDto })
  @ApiNotFoundResponse({ description: "Pastor not found" })
  findOne(@Param("id", ParseIntPipe) id: number): Promise<PastorResponseDto> {
    return this.pastorService.findById(id);
  }
}
