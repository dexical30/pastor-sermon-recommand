import { EnvSchema, GoogleApiSchema } from "@/common/config/env.schema";
import { Provider } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { YoutubeApiService } from "./youtube-api.service";

const YoutubeApiProvider: Provider = {
  provide: "YOUTUBE_API",
  useFactory: (config: ConfigService<EnvSchema>) => {
    return new YoutubeApiService(
      config.getOrThrow<GoogleApiSchema>("google")?.youtubeApiKey ?? ""
    );
  },
  inject: [ConfigService],
};

export default YoutubeApiProvider;
