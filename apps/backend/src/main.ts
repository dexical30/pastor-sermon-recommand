import { ClassSerializerInterceptor, ValidationPipe } from "@nestjs/common";
import { NestFactory, Reflector } from "@nestjs/core";
import cookieParser from "cookie-parser";
import { AppModule } from "./app.module";
import { setupSwagger } from "./infra/swagger/setup";

import "@infra/sentry/instrument";

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.use(cookieParser());
  app.setGlobalPrefix("api/v1");
  app.useGlobalInterceptors(new ClassSerializerInterceptor(app.get(Reflector)));
  app.useGlobalPipes(new ValidationPipe({ transform: true }));

  if (process.env.NODE_ENV !== "production") {
    // credentials: true 사용 시 origin은 반드시 구체적인 출처여야 함 (* 불가)
    const devOrigins = [
      "http://localhost:3000",
      "http://localhost:5173",
      "http://127.0.0.1:3000",
      "http://127.0.0.1:5173",
    ];
    app.enableCors({
      origin: devOrigins,
      credentials: true,
    });
  } else {
    app.enableCors({
      origin: [
        "https://churchpastor.zenithmaker.com",
        "https://churchpastor-admin.zenithmaker.com",
      ],
      credentials: true,
    });
  }

  setupSwagger(app);
  const port = process.env.SERVER_PORT ?? 3000;
  await app.listen(port);

  // 개발 환경일 때 서버 주소와 Swagger 주소 출력
  const isDevelopment = process.env.NODE_ENV !== "production";
  if (isDevelopment) {
    const baseUrl = `http://localhost:${port}`;
    console.log("\n🚀 서버가 시작되었습니다!");
    console.log(`📡 API 주소: ${baseUrl}/api/v1`);
    console.log(`📚 Swagger 문서: ${baseUrl}/docs`);
    console.log("");
  }
}
bootstrap();
