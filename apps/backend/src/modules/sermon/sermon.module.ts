import { Module } from "@nestjs/common";
import { ChatModule } from "../chat/chat.module";
import { SermonRepository } from "./repository/sermon.repository";
import { SermonController } from "./interfaces/http/public/sermon.controller";
import { SermonService } from "./interfaces/http/public/sermon.service";

@Module({
  imports: [ChatModule],
  controllers: [SermonController],
  providers: [SermonRepository, SermonService],
  exports: [SermonRepository],
})
export class SermonModule {}
