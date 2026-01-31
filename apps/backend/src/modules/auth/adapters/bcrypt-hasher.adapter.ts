import type { AuthSchema, EnvSchema } from "@/common/config/env.schema";
import { Injectable } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import * as bcrypt from "bcrypt";
import { PasswordHasherPort } from "../ports/password-hasher.port";

@Injectable()
export class BcryptHasherAdapter implements PasswordHasherPort {
  private readonly rounds: number;

  constructor(private readonly configService: ConfigService<EnvSchema>) {
    const authConfig = this.configService.get<AuthSchema>("auth");
    this.rounds = authConfig?.rounds || 10;
  }

  hash(password: string): string {
    const salt = bcrypt.genSaltSync(this.rounds);
    return bcrypt.hashSync(password, salt);
  }

  compare(password: string, hashedPassword: string): boolean {
    return bcrypt.compareSync(password, hashedPassword);
  }
}
