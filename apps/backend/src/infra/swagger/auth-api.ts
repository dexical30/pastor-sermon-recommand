import { ApiBearerAuth } from "@nestjs/swagger";

export const ACCESS_TOKEN_NAME = "access-token";

export const ApiAuth = () => ApiBearerAuth(ACCESS_TOKEN_NAME);
