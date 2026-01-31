import { Module } from "@nestjs/common";
import { AuthModule } from "./auth/auth.module";
import { ChatModule } from "./chat/chat.module";
import { UserModule } from "./user/user.module";
import { SermonModule } from './sermon/sermon.module';
import { PastorModule } from './pastor/pastor.module';

@Module({
  imports: [UserModule, AuthModule, ChatModule, SermonModule, PastorModule],
})
export class DomainModule {}
