import { Public } from "@/common";
import { Controller, Get } from "@nestjs/common";
import { ApiOkResponse, ApiTags } from "@nestjs/swagger";
import { HealthResponseDto } from "./dto/health.response.dto";

@Controller("health")
@ApiTags("Health")
@Public()
export class HealthController {
  @Get()
  @ApiOkResponse({ type: HealthResponseDto })
  async health(): Promise<HealthResponseDto> {
    return { status: "ok" };
  }
}
