import { Module } from "@nestjs/common";
import { YoutubeApiModule } from "@/infra/youtube-api/youtube-api.module";
import { ChatModule } from "../chat/chat.module";
import { AdminSermonController } from "./interfaces/http/admin/admin-sermon.controller";
import { AdminSermonService } from "./interfaces/http/admin/admin-sermon.service";
import { SermonController } from "./interfaces/http/public/sermon.controller";
import { SermonService } from "./interfaces/http/public/sermon.service";
import { SermonEmbedModule } from "./modules/sermon-embed/sermon-embed.module";
import { SermonJobModule } from "./modules/sermon-job/sermon-job.module";
import { SermonRepository } from "./repository/sermon.repository";

@Module({
  imports: [ChatModule, SermonEmbedModule, SermonJobModule, YoutubeApiModule],
  controllers: [SermonController, AdminSermonController],
  providers: [SermonRepository, SermonService, AdminSermonService],
  exports: [SermonRepository],
})
export class SermonModule {}
