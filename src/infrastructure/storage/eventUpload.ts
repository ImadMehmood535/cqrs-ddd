import { ConfigService } from '@nestjs/config';
import { MulterOptions } from '@nestjs/platform-express/multer/interfaces/multer-options.interface';
import type { Request } from 'express';
import * as multerS3 from 'multer-s3';
import { UnsupportedFileError } from '../../shared/errors/UnsupportedFileError';
import { createS3Client } from './s3.client';

const MAX_FILE_SIZE = 250 * 1024 * 1024; // 250MB

const ALLOWED_MIME_TYPES = [
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
  'video/mp4',
  'video/quicktime',
  'application/pdf',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
];

/**
 * Streams the `attachment` and `crousal_image` fields straight to S3, matching
 * the feeds service's event pipeline: same bucket, same `uploads/events/...` key
 * layout, same mime whitelist and 250MB cap. No `contentType` is declared, so
 * objects keep the default content type they have always been written with.
 */
export function createEventUploadOptions(config: ConfigService): MulterOptions {
  const s3 = createS3Client(config);

  return {
    storage: multerS3({
      s3,
      bucket: config.get<string>('AWS_BUCKET_NAME', ''),
      metadata: (_req, file, cb) => {
        cb(null, {
          fieldName: file.fieldname,
          size: file.size ? file.size.toString() : '0',
        });
      },
      key: (_req, file, cb) => {
        const folder = file.mimetype.startsWith('video/')
          ? 'uploads/events/videos'
          : 'uploads/events/images';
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
          new UnsupportedFileError(
            'Only PNG, JPG, JPEG, WEBP, MP4, MOV, DOCX, and PDF files are allowed',
          ),
          false,
        );
      }
    },
    limits: { fileSize: MAX_FILE_SIZE },
  };
}
