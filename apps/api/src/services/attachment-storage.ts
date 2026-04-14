import { randomUUID } from "node:crypto";
import { mkdirSync, writeFileSync } from "node:fs";
import { extname, join } from "node:path";

export type StoredAttachment = {
  id: string;
  originalFilename: string;
  storagePath: string;
  url: string;
  mimeType: string;
  fileSize: number;
  width: number | null;
  height: number | null;
};

export function createAttachmentStorage(uploadDir: string) {
  mkdirSync(uploadDir, { recursive: true });

  return {
    persist(files: Express.Multer.File[]): StoredAttachment[] {
      return files.map((file) => {
        const id = randomUUID();
        const extension = extname(file.originalname) || ".bin";
        const filename = `${id}${extension}`;
        const storagePath = join(uploadDir, filename);

        writeFileSync(storagePath, file.buffer);

        return {
          id,
          originalFilename: file.originalname,
          storagePath,
          url: `/uploads/${filename}`,
          mimeType: file.mimetype,
          fileSize: file.size,
          width: null,
          height: null
        };
      });
    }
  };
}
