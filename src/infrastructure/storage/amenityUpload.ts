import { BadRequestException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { MulterOptions } from '@nestjs/platform-express/multer/interfaces/multer-options.interface';
import type { Request } from 'express';
import * as multerS3 from 'multer-s3';
import { createS3Client } from './s3.client';

const MAX_FILE_SIZE = 100 * 1024 * 1024; // 100MB

const ALLOWED_MIME_TYPES = [
  'image/jpeg',
  'image/jpg',
  'application/octet-stream',
  'image/svg+xml',
  'image/png',
  'image/svg',
  'video/mp4',
  'application/pdf',
  'application/msword',
  'video/quicktime',
  'text/csv',
  'application/csv',
];

/**
 * Multer options that stream the `images` field straight to S3, mirroring the
 * project service's upload pipeline (bucket, key layout, mime filter, 100MB cap).
 */
export function createAmenityUploadOptions(
  config: ConfigService,
): MulterOptions {
  const s3 = createS3Client(config);

  return {
    storage: multerS3({
      s3,
      bucket: config.get<string>('AWS_BUCKET_NAME', ''),
      contentType: multerS3.AUTO_CONTENT_TYPE,
      metadata: (_req, file, cb) => {
        cb(null, {
          fieldName: file.fieldname,
          size: file.size ? file.size.toString() : '0',
        });
      },
      key: (_req, file, cb) => {
        const folder = file.mimetype.startsWith('video/')
          ? 'uploads/project/videos'
          : 'uploads/project/images';
        cb(null, `${folder}/${Date.now()}-${file.originalname}`);
      },
    }),
    fileFilter: (
      _req: Request,
      file: Express.Multer.File,
      cb: (error: Error | null, acceptFile: boolean) => void,
    ) => {
      if (ALLOWED_MIME_TYPES.includes(file.mimetype)) {
        cb(null, true);
      } else {
        cb(
          new BadRequestException('Only JPEG, PNG, and MP4 files are allowed'),
          false,
        );
      }
    },
    limits: { fileSize: MAX_FILE_SIZE },
  };
}
