import {
  DeleteObjectCommand,
  HeadObjectCommand,
  S3Client,
} from '@aws-sdk/client-s3';
import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { IAttachmentStorage } from './abstraction/IAttachmentStorage';
import { createS3Client } from './s3.client';

const DEFAULT_CLOUDFRONT_ORIGIN = 'https://dkneumcx0kith.cloudfront.net';

@Injectable()
export class AttachmentStorage implements IAttachmentStorage {
  private readonly logger = new Logger(AttachmentStorage.name);
  private readonly s3: S3Client;

  constructor(private readonly config: ConfigService) {
    this.s3 = createS3Client(config);
  }

  async sizeOf(key: string, fallbackSize: number): Promise<number> {
    const bucket = this.bucket();
    if (!bucket || !key) return fallbackSize;

    try {
      const { ContentLength } = await this.s3.send(
        new HeadObjectCommand({ Bucket: bucket, Key: key }),
      );
      return ContentLength ?? fallbackSize;
    } catch (error) {
      this.logger.error(
        `Could not read object metadata for ${key}; using the uploaded size instead.`,
        error instanceof Error ? error.stack : String(error),
      );
      return fallbackSize;
    }
  }

  async deleteByUrl(url: string): Promise<void> {
    const bucket = this.bucket();
    const key = this.toObjectKey(url);
    if (!bucket || !key) return;

    try {
      await this.s3.send(new DeleteObjectCommand({ Bucket: bucket, Key: key }));
    } catch {
      // A replaced attachment that cannot be removed must not fail the update.
    }
  }

  /**
   * Derives an object key from a stored attachment URL. Carried over from the
   * feeds service unchanged, including the S3-host branch that drops the leading
   * path segment: production stores CloudFront URLs, so that branch is only
   * reached by older non-production rows, and widening it here would start
   * deleting objects that have always been left in place.
   */
  private toObjectKey(url: string): string {
    const cloudFrontOrigin = this.config.get<string>(
      'CLOUDFRONT_ORIGIN',
      DEFAULT_CLOUDFRONT_ORIGIN,
    );
    const cloudFrontHost = cloudFrontOrigin.replace(/^https?:\/\//, '');
    const bucket = this.bucket();

    if (url.includes(cloudFrontHost)) {
      return url.replace(`${cloudFrontOrigin}/`, '');
    }

    if (bucket && url.includes(`${bucket}.s3`)) {
      return url.split(`${bucket}.s3`)[1].split('/').slice(2).join('/');
    }

    return url;
  }

  private bucket(): string {
    return this.config.get<string>('AWS_BUCKET_NAME', '');
  }
}
