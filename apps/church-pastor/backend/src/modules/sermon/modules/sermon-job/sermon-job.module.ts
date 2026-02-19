import { RedisModule } from "@/infra/redis/redis.module";
import { Module } from "@nestjs/common";
import { AdminSermonJobController } from "./sermon-job.controller";
import { AdminSermonJobService } from "./sermon-job.service";

@Module({
  imports: [RedisModule],
  controllers: [AdminSermonJobController],
  providers: [AdminSermonJobService],
})
export class SermonJobModule {}
