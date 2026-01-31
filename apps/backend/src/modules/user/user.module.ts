import { Module } from "@nestjs/common";
import { AuthModule } from "../auth/auth.module";
import { UserRepository } from "./repository/user.repository";
import { UserReadAdapter } from "./adapters/user-read.adapter";
import { UserController } from "./interfaces/http/public/user.controller";
import { UserService } from "./interfaces/http/public/user.service";
import {
  AdminUserController,
  CreateAdminController,
} from "./interfaces/http/admin/admin-user.controller";
import { AdminUserService } from "./interfaces/http/admin/admin-user.service";
import { USER_READ_PORT } from "../auth/ports/user-read.port";

@Module({
  imports: [AuthModule],
  controllers: [UserController, AdminUserController, CreateAdminController],
  providers: [
    UserRepository,
    UserService,
    AdminUserService,
    {
      provide: USER_READ_PORT,
      useClass: UserReadAdapter,
    },
  ],
  exports: [UserRepository, USER_READ_PORT],
})
export class UserModule {}
