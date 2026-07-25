import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { IAssetUrlResolver } from './abstraction/IAssetUrlResolver';

// Fallbacks used when S3_ORIGIN / CLOUDFRONT_ORIGIN are not set in the env.
const DEFAULT_S3_ORIGIN = 'https://invespy-assets.s3.us-east-1.amazonaws.com';
const DEFAULT_CLOUDFRONT_ORIGIN = 'https://dkneumcx0kith.cloudfront.net';

@Injectable()
export class AssetUrlResolver implements IAssetUrlResolver {
  constructor(private readonly config: ConfigService) {}

  resolve(location: string): string {
    if (this.config.get<string>('NODE_ENV') === 'production') {
      const s3Origin = this.config.get<string>('S3_ORIGIN', DEFAULT_S3_ORIGIN);
      const cloudFrontOrigin = this.config.get<string>(
        'CLOUDFRONT_ORIGIN',
        DEFAULT_CLOUDFRONT_ORIGIN,
      );
      return location.replace(s3Origin, cloudFrontOrigin);
    }
    return location;
  }
}
