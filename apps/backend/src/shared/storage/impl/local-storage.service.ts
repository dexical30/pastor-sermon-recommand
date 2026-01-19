// local-storage.service.ts
import { Injectable } from "@nestjs/common";
import { StorageService } from "../storage.interface";
import * as fs from "fs";
import * as path from "path";
import { ConfigService } from "@nestjs/config";

@Injectable()
export class LocalStorageService implements StorageService {
  constructor(private readonly configService: ConfigService) {}

  async upload(file: Express.Multer.File, uploadPath: string) {
    const dir = path.join(process.cwd(), "uploads", uploadPath);
    fs.mkdirSync(dir, { recursive: true });

    const filePath = path.join(dir, file.originalname);
    fs.writeFileSync(filePath, file.buffer);

    return {
      key: filePath,
      url: `/uploads/${uploadPath}/${file.originalname}`,
    };
  }

  async uploadBuffer(buffer: Buffer, uploadPath: string) {
    const dir = path.join(process.cwd(), "uploads", uploadPath);
    fs.mkdirSync(dir, { recursive: true });

    const filePath = path.join(dir, uploadPath);
    fs.writeFileSync(filePath, buffer);

    return {
      key: filePath,
      url: `/uploads/${uploadPath}`,
    };
  }

  async delete(key: string) {
    if (fs.existsSync(key)) {
      fs.unlinkSync(key);
    }
  }

  getUrl(key: string) {
    return `/uploads/${key}`;
  }

  getSignedUrl(key: string) {
    return `${this.configService.get("storage.url")}/${key}`;
  }
}
