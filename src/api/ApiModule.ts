import { Module } from '@nestjs/common';
import { APP_FILTER } from '@nestjs/core';
import { AppApplicationModule } from '../application/modules/app/AppApplicationModule';
import { BookModule } from '../application/modules/book/BookModule';
import { AppController } from './controllers/AppController';
import { BookController } from './controllers/BookController';
import { DomainExceptionFilter } from './filters/DomainExceptionFilter';
import { BedroomModule } from '../application/modules/bedroom/BedroomModule';
import { BedroomController } from './controllers/BedroomController';

@Module({
  imports: [AppApplicationModule, BookModule, BedroomModule],
  controllers: [AppController, BookController, BedroomController],
  providers: [{ provide: APP_FILTER, useClass: DomainExceptionFilter }],
})
export class ApiModule {}
