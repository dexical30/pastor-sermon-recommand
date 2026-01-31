import { Module } from "@nestjs/common";
import { AuthModule } from "../auth/auth.module";
import { USER_READ_PORT } from "../auth/ports/user-read.port";
import { UserReadAdapter } from "./adapters/user-read.adapter";
import { AdminUserController } from "./interfaces/http/admin/admin-user.controller";
import { AdminUserService } from "./interfaces/http/admin/admin-user.service";
import { UserController } from "./interfaces/http/public/user.controller";
import { UserService } from "./interfaces/http/public/user.service";
import { UserRepository } from "./repository/user.repository";

@Module({
  imports: [AuthModule],
  controllers: [UserController, AdminUserController],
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
