import { ConfigModule } from "@/common/config/config.module";
import { Module } from "@nestjs/common";
import { YoutubeApiService } from "./youtube-api.service";
import YoutubeApiProvider from "./youtube-api.provider";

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

