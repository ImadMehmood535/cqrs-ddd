import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { DeveloperModel } from '@domain/aggregates/DeveloperAggregate/DeveloperModel';
import { DEVELOPER_QUERIES } from '@infrastructure/queries/abstraction/IDeveloperQueries';
import { DeveloperQueries } from '@infrastructure/queries/DeveloperQueries';
import { DEVELOPER_REPOSITORY } from '@infrastructure/repositories/abstraction/IDeveloperRepository';
import { DeveloperRepository } from '@infrastructure/repositories/DeveloperRepository';

@Module({
  imports: [SequelizeModule.forFeature([DeveloperModel])],
  providers: [
    { provide: DEVELOPER_REPOSITORY, useClass: DeveloperRepository },
    { provide: DEVELOPER_QUERIES, useClass: DeveloperQueries },
  ],
  exports: [DEVELOPER_REPOSITORY, DEVELOPER_QUERIES],
})
export class DeveloperPersistenceModule {}
