// storage.interface.ts
export interface StorageService {
  upload(
    file: Express.Multer.File,
    path: string
  ): Promise<{ url: string; key: string }>;

  uploadBuffer(
    buffer: Buffer,
    path: string
  ): Promise<{ url: string; key: string }>;

  delete(key: string): Promise<void>;

  getUrl(key: string): string;

  getSignedUrl(key: string): string;
}
