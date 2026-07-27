import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { ProjectModel } from '@domain/aggregates/ProjectAggregate/ProjectModel';
import { PROJECT_QUERIES } from '@infrastructure/queries/abstraction/IProjectQueries';
import { ProjectQueries } from '@infrastructure/queries/ProjectQueries';
import { PROJECT_REPOSITORY } from '@infrastructure/repositories/abstraction/IProjectRepository';
import { ProjectRepository } from '@infrastructure/repositories/ProjectRepository';

@Module({
  imports: [SequelizeModule.forFeature([ProjectModel])],
  providers: [
    { provide: PROJECT_REPOSITORY, useClass: ProjectRepository },
    { provide: PROJECT_QUERIES, useClass: ProjectQueries },
  ],
  exports: [PROJECT_REPOSITORY, PROJECT_QUERIES],
})
export class ProjectPersistenceModule {}
