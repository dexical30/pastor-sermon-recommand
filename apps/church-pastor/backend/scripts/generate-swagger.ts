import { AppModule } from "@/app.module";
import { swaggerConfig } from "@infra/swagger/setup";
import { NestFactory } from "@nestjs/core";
import { SwaggerModule } from "@nestjs/swagger";
import fs from "fs";

async function run() {
  const app = await NestFactory.create(AppModule);

  const document = SwaggerModule.createDocument(app as any, swaggerConfig);
  fs.writeFileSync("./swagger.json", JSON.stringify(document, null, 2));

  await app.close();

  console.log("Swagger documentation generated successfully");
}

run();
