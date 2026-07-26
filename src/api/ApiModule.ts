import { Module } from '@nestjs/common';
import { APP_FILTER } from '@nestjs/core';
import { EventModule } from '../application/modules/event/EventModule';
import { AppApplicationModule } from '../application/modules/app/AppApplicationModule';
import { HttpClientsModule } from '../infrastructure/http/HttpClientsModule';
import { StorageModule } from '../infrastructure/storage/StorageModule';
import { AppController } from './controllers/AppController';
import { EventController } from './controllers/EventController';
import { ApiExceptionFilter } from './filters/ApiExceptionFilter';
import { AuthGuard } from './guards/AuthGuard';

@Module({
  // EventModule re-exports CqrsModule (the CommandBus/QueryBus the controller
  // uses); StorageModule supplies the configured multer upload pipeline;
  // HttpClientsModule supplies the user directory the AuthGuard checks against.
  imports: [
    AppApplicationModule,
    EventModule,
    StorageModule,
    HttpClientsModule,
  ],
  controllers: [AppController, EventController],
  providers: [AuthGuard, { provide: APP_FILTER, useClass: ApiExceptionFilter }],
})
export class ApiModule {}
