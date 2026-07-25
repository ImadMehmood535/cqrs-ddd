/// <reference types="multer" />
// Minimal type declarations for multer-s3 v3 (no official types are published).
// Kept fully self-contained: it does NOT import from the `multer` runtime
// package (which ships no types), so the module always resolves to concrete
// types regardless of editor/lint module-resolution quirks.
declare module 'multer-s3' {
  import { S3Client } from '@aws-sdk/client-s3';
  import { Request } from 'express';
  import { Readable } from 'stream';

  // Structural equivalent of multer's `StorageEngine` (assignable to it).
  interface StorageEngine {
    _handleFile(
      req: Request,
      file: Express.Multer.File,
      callback: (error?: unknown, info?: Partial<Express.Multer.File>) => void,
    ): void;
    _removeFile(
      req: Request,
      file: Express.Multer.File,
      callback: (error: Error | null) => void,
    ): void;
  }

  type FileCallback<T> = (
    req: Request,
    file: Express.Multer.File,
    callback: (error: Error | null, value?: T) => void,
  ) => void;

  type ContentTypeFn = (
    req: Request,
    file: Express.Multer.File,
    callback: (error: Error | null, mime?: string, stream?: Readable) => void,
  ) => void;

  interface Options {
    s3: S3Client;
    bucket: string | FileCallback<string>;
    key?: FileCallback<string>;
    acl?: string | FileCallback<string>;
    contentType?: ContentTypeFn;
    contentDisposition?: string | FileCallback<string>;
    metadata?: FileCallback<Record<string, string>>;
    cacheControl?: string | FileCallback<string>;
    serverSideEncryption?: string | FileCallback<string>;
  }

  function multerS3(options: Options): StorageEngine;

  namespace multerS3 {
    const AUTO_CONTENT_TYPE: ContentTypeFn;
    const DEFAULT_CONTENT_TYPE: ContentTypeFn;
  }

  export = multerS3;
}
