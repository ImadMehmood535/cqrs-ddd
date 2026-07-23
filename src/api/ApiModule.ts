import { Module } from '@nestjs/common';
import { APP_FILTER } from '@nestjs/core';
import { AppApplicationModule } from '@application/modules/app/AppApplicationModule';
import { BookModule } from '@application/modules/book/BookModule';
import { CountryModule } from '@application/modules/country/CountryModule';
import { AppController } from './controllers/AppController';
import { BookController } from './controllers/BookController';
import { CountryController } from './controllers/CountryController';
import { DomainExceptionFilter } from './filters/DomainExceptionFilter';

@Module({
  imports: [AppApplicationModule, BookModule, CountryModule],
  controllers: [AppController, BookController, CountryController],
  providers: [{ provide: APP_FILTER, useClass: DomainExceptionFilter }],
})
export class ApiModule {}
