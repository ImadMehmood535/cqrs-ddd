import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { MulterModule } from '@nestjs/platform-express';
import { AssetUrlResolver } from './AssetUrlResolver';
import { AttachmentStorage } from './AttachmentStorage';
import { ASSET_URL_RESOLVER } from './abstraction/IAssetUrlResolver';
import { ATTACHMENT_STORAGE } from './abstraction/IAttachmentStorage';
import { createEventUploadOptions } from './eventUpload';

@Module({
  imports: [
    MulterModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => createEventUploadOptions(config),
    }),
  ],
  providers: [
    { provide: ASSET_URL_RESOLVER, useClass: AssetUrlResolver },
    { provide: ATTACHMENT_STORAGE, useClass: AttachmentStorage },
  ],
  exports: [MulterModule, ASSET_URL_RESOLVER, ATTACHMENT_STORAGE],
})
export class StorageModule {}
