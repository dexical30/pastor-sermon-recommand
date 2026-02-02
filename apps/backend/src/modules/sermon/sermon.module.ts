import { BullModule } from "@nestjs/bullmq";
import { Module } from "@nestjs/common";
import { ChatModule } from "../chat/chat.module";
import { SermonController } from "./interfaces/http/public/sermon.controller";
import { SermonService } from "./interfaces/http/public/sermon.service";
import { SermonRepository } from "./repository/sermon.repository";

@Module({
  imports: [
    ChatModule,
    BullModule.registerQueue({
      name: "sermon",
    }),
  ],
  controllers: [SermonController],
  providers: [SermonRepository, SermonService],
  exports: [SermonRepository],
})
export class SermonModule {}
