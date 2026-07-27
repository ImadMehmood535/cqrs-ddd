import { Module } from '@nestjs/common';
import { APP_FILTER } from '@nestjs/core';
import { AppApplicationModule } from '@application/modules/app/AppApplicationModule';
import { BookModule } from '@application/modules/book/BookModule';
import { CountryModule } from '@application/modules/country/CountryModule';
import { DeveloperModule } from '@application/modules/developer/DeveloperModule';
import { ProjectModule } from '@application/modules/project/ProjectModule';
import { AppController } from './controllers/AppController';
import { BookController } from './controllers/BookController';
import { CountryController } from './controllers/CountryController';
import { DeveloperController } from './controllers/DeveloperController';
import { ProjectController } from './controllers/ProjectController';
import { DomainExceptionFilter } from './filters/DomainExceptionFilter';

@Module({
  imports: [
    AppApplicationModule,
    BookModule,
    CountryModule,
    DeveloperModule,
    ProjectModule,
  ],
  controllers: [
    AppController,
    BookController,
    CountryController,
    DeveloperController,
    ProjectController,
  ],
  providers: [{ provide: APP_FILTER, useClass: DomainExceptionFilter }],
})
export class ApiModule {}
