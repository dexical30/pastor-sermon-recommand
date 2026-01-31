import { Module } from "@nestjs/common";
import { ChatRepository } from "./repository/chat.repository";
import { ChatService } from "./application/chat.service";
import { ChatController } from "./interfaces/http/public/chat.controller";

@Module({
  controllers: [ChatController],
  providers: [ChatRepository, ChatService],
  exports: [ChatService],
})
export class ChatModule {}
