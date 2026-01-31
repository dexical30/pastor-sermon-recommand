import { Module } from "@nestjs/common";
import { PastorRepository } from "./repository/pastor.repository";
import { PastorController } from "./interfaces/http/public/pastor.controller";
import { PastorService } from "./interfaces/http/public/pastor.service";

@Module({
  controllers: [PastorController],
  providers: [PastorRepository, PastorService],
  exports: [PastorRepository],
})
export class PastorModule {}
