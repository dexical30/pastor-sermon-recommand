import { INestApplication } from "@nestjs/common";
import { DocumentBuilder, SwaggerModule } from "@nestjs/swagger";
import fs from "fs";
import { ACCESS_TOKEN_NAME } from "./auth-api";

export const setupSwagger = (app: INestApplication) => {
  const config = new DocumentBuilder()
    .setTitle("Church Pastor API")
    .setDescription("Church Pastor API v1")
    .setVersion("1.0")
    .addBearerAuth(
      {
        type: "http",
        scheme: "bearer",
        bearerFormat: "JWT",
        in: "header",
      },
      ACCESS_TOKEN_NAME
    )
    .build();
  const documentFactory = () => SwaggerModule.createDocument(app, config);

  SwaggerModule.setup("docs", app, documentFactory);

  const document = documentFactory();
  fs.writeFileSync("./swagger.json", JSON.stringify(document, null, 2));
};
