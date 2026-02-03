import { Module } from "@nestjs/common";
import { AuthModule } from "./auth/auth.module";
import { UserModule } from "./user/user.module";
import { ChatModule } from "./chat/chat.module";
import { SermonModule } from "./sermon/sermon.module";
import { PastorModule } from "./pastor/pastor.module";
import { YoutubeModule } from "./youtube/youtube.module";

@Module({
  imports: [
    AuthModule,
    UserModule,
    ChatModule,
    SermonModule,
    PastorModule,
    YoutubeModule,
  ],
})
export class DomainModule {}
