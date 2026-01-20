import { ClassSerializerInterceptor, ValidationPipe } from "@nestjs/common";
import { NestFactory, Reflector } from "@nestjs/core";
import { AppModule } from "./app.module";
import { setupSwagger } from "./shared/swagger/setup";

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Graceful shutdown with timeout (dev: 빠른 재시작을 위해 1초 타임아웃)
  const shutdown = async (signal: string) => {
    console.log(`\n${signal} received, shutting down...`);
    const forceExit = setTimeout(() => process.exit(0), 1000);
    try {
      await app.close();
    } finally {
      clearTimeout(forceExit);
      process.exit(0);
    }
  };

  process.on("SIGINT", () => shutdown("SIGINT"));
  process.on("SIGTERM", () => shutdown("SIGTERM"));

  app.setGlobalPrefix("api/v1");
  app.useGlobalInterceptors(new ClassSerializerInterceptor(app.get(Reflector)));
  app.useGlobalPipes(new ValidationPipe({ transform: true }));

  setupSwagger(app);
  await app.listen(process.env.SERVER_PORT ?? 3000);
}
bootstrap();
