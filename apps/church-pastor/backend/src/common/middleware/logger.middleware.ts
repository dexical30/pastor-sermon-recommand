import { Injectable, Logger, NestMiddleware } from "@nestjs/common";
import { NextFunction, Request, Response } from "express";

@Injectable()
export class LoggerMiddleware implements NestMiddleware {
  private logger = new Logger("HTTP");

  use(req: Request, res: Response, next: NextFunction) {
    const { method, originalUrl, ip } = req;
    const userAgent = req.get("user-agent") || "";
    const startTime = Date.now();

    res.on("finish", () => {
      const { statusCode } = res;
      const duration = Date.now() - startTime;
      const contentLength = res.get("content-length") || 0;

      const statusColor = this.getStatusColor(statusCode);
      this.logger.log(
        `${statusColor}${method} ${originalUrl} ${statusCode}\x1b[0m - ${duration}ms ${contentLength}b`
      );
    });

    next();
  }

  private getStatusColor(status: number): string {
    if (status >= 500) return "\x1b[31m"; // Red
    if (status >= 400) return "\x1b[33m"; // Yellow
    if (status >= 300) return "\x1b[36m"; // Cyan
    if (status >= 200) return "\x1b[32m"; // Green
    return "\x1b[0m"; // Default
  }
}
