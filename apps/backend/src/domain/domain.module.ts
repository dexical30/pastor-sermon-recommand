import { Module } from "@nestjs/common";
import { UserModule } from "./user/user.module";
import { AuthModule } from "./auth/auth.module";
import { FeedModule } from "./feed/feed.module";
import { AiGeneratorModule } from "./ai-generator/ai-generator.module";
import { VideoModule } from "./video/video.module";

@Module({
  imports: [UserModule, AuthModule, FeedModule, AiGeneratorModule, VideoModule],
})
export class DomainModule {}
