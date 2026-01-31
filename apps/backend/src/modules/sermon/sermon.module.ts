import { Module } from "@nestjs/common";
import { ChatModule } from "../chat/chat.module";
import { SermonController } from "./sermon.controller";
import { SermonService } from "./sermon.service";

@Module({
  imports: [ChatModule],
  controllers: [SermonController],
  providers: [SermonService],
})
export class SermonModule {}
