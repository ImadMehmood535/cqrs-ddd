import { Module } from '@nestjs/common';
import { APP_FILTER } from '@nestjs/core';
import { AppApplicationModule } from '../application/modules/app/AppApplicationModule';
import { BookModule } from '../application/modules/book/BookModule';
import { AppController } from './controllers/AppController';
import { BookController } from './controllers/BookController';
import { DomainExceptionFilter } from './filters/DomainExceptionFilter';

@Module({
  imports: [AppApplicationModule, BookModule],
  controllers: [AppController, BookController],
  providers: [{ provide: APP_FILTER, useClass: DomainExceptionFilter }],
})
export class ApiModule {}
