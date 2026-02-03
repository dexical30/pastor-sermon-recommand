import { Module } from "@nestjs/common";
import { AuthModule } from "./auth/auth.module";
import { ChatModule } from "./chat/chat.module";
import { HealthModule } from "./health/health.module";
import { PastorModule } from "./pastor/pastor.module";
import { SermonModule } from "./sermon/sermon.module";
import { UserModule } from "./user/user.module";
import { YoutubeModule } from "./youtube/youtube.module";

@Module({
  imports: [
    AuthModule,
    UserModule,
    ChatModule,
    SermonModule,
    PastorModule,
    YoutubeModule,
    HealthModule,
  ],
})
export class DomainModule {}
