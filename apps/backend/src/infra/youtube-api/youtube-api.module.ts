import { ConfigModule } from "@/common/config/config.module";
import { Module } from "@nestjs/common";
import YoutubeApiProvider from "./youtube-api.provider";
import { YoutubeApiService } from "./youtube-api.service";

const YOUTUBE_API = "YOUTUBE_API";

@Module({
  imports: [ConfigModule],
  providers: [
    YoutubeApiProvider,
    {
      provide: YoutubeApiService,
      useExisting: YOUTUBE_API,
    },
  ],
  exports: [YOUTUBE_API, YoutubeApiService],
})
export class YoutubeApiModule {}
