import { Module } from "@nestjs/common";
import { YoutubeApiModule } from "@/infra/youtube-api/youtube-api.module";
import { AdminYoutubeController } from "./interfaces/http/admin/admin-youtube.controller";
import { AdminYoutubeService } from "./interfaces/http/admin/admin-youtube.service";
import { YoutubeRepository } from "./repository/youtube.repository";

@Module({
  imports: [YoutubeApiModule],
  controllers: [AdminYoutubeController],
  providers: [YoutubeRepository, AdminYoutubeService],
})
export class YoutubeModule {}
