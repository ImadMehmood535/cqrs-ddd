import { Module } from '@nestjs/common';
import { APP_FILTER } from '@nestjs/core';
import { AmenityModule } from '../application/modules/amenity/AmenityModule';
import { AppApplicationModule } from '../application/modules/app/AppApplicationModule';
import { StorageModule } from '../infrastructure/storage/StorageModule';
import { AmenityController } from './controllers/AmenityController';
import { AppController } from './controllers/AppController';
import { DomainExceptionFilter } from './filters/DomainExceptionFilter';

@Module({
  imports: [AppApplicationModule, AmenityModule, StorageModule],
  controllers: [AppController, AmenityController],
  providers: [{ provide: APP_FILTER, useClass: DomainExceptionFilter }],
})
export class ApiModule {}
