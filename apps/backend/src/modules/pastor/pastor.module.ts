import { Module } from "@nestjs/common";
import { PastorRepository } from "./repository/pastor.repository";
import { AdminPastorController } from "./interfaces/http/admin/admin-pastor.controller";
import { AdminPastorService } from "./interfaces/http/admin/admin-pastor.service";
import { PastorController } from "./interfaces/http/public/pastor.controller";
import { PastorService } from "./interfaces/http/public/pastor.service";

@Module({
  controllers: [PastorController, AdminPastorController],
  providers: [PastorRepository, PastorService, AdminPastorService],
  exports: [PastorRepository],
})
export class PastorModule {}
