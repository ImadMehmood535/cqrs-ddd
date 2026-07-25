import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { MulterModule } from '@nestjs/platform-express';
import { AssetUrlResolver } from './AssetUrlResolver';
import { ASSET_URL_RESOLVER } from './abstraction/IAssetUrlResolver';
import { createAmenityUploadOptions } from './amenityUpload';

@Module({
  imports: [
    MulterModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => createAmenityUploadOptions(config),
    }),
  ],
  providers: [{ provide: ASSET_URL_RESOLVER, useClass: AssetUrlResolver }],
  exports: [MulterModule, ASSET_URL_RESOLVER],
})
export class StorageModule {}
