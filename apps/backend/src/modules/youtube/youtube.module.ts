import { Module } from "@nestjs/common";
import { ConfigModule } from "@/common/config/config.module";
import YoutubeApiProvider from "@/infra/youtube-api/youtube-api.provider";
import { AdminYoutubeController } from "./interfaces/http/admin/admin-youtube.controller";
import { AdminYoutubeService } from "./interfaces/http/admin/admin-youtube.service";
import { YoutubeRepository } from "./repository/youtube.repository";

@Module({
  imports: [ConfigModule],
  controllers: [AdminYoutubeController],
  providers: [YoutubeApiProvider, YoutubeRepository, AdminYoutubeService],
})
export class YoutubeModule {}
