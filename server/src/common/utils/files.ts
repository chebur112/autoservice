import { BadRequestException } from '@nestjs/common';
import { MulterOptions } from '@nestjs/platform-express/multer/interfaces/multer-options.interface';
import { randomUUID } from 'crypto';
import { rm } from 'fs/promises';
import { diskStorage } from 'multer';
import { join } from 'path';

export const UPLOADS_DIR = join(__dirname, '..', '..', '..', 'uploads');

const EXTENSIONS: Record<string, string> = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
};

export function imageUpload(folder: 'parts' | 'orders'): MulterOptions {
  return {
    storage: diskStorage({
      destination: join(UPLOADS_DIR, folder),
      filename: (_req, file, callback) => callback(null, randomUUID() + EXTENSIONS[file.mimetype]),
    }),
    limits: { fileSize: 5 * 1024 * 1024 },
    fileFilter: (_req, file, callback) => {
      if (EXTENSIONS[file.mimetype]) {
        callback(null, true);
      } else {
        callback(new BadRequestException('Допустимы только изображения JPEG, PNG и WebP'), false);
      }
    },
  };
}

export function toUploadUrl(file: Express.Multer.File, folder: 'parts' | 'orders') {
  return `/uploads/${folder}/${file.filename}`;
}

export async function removeUpload(url: string | null) {
  if (url?.startsWith('/uploads/')) {
    await rm(join(UPLOADS_DIR, url.slice('/uploads/'.length)), { force: true });
  }
}
