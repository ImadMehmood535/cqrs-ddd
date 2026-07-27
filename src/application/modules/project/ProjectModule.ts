import { Module } from '@nestjs/common';
import { CqrsModule } from '@nestjs/cqrs';
import { DeveloperPersistenceModule } from '@infrastructure/persistence/DeveloperPersistenceModule';
import { ProjectPersistenceModule } from '@infrastructure/persistence/ProjectPersistenceModule';
import { CreateProjectCommandHandler } from './features/createproject/CreateProjectCommandHandler';
import { DeleteProjectCommandHandler } from './features/deleteproject/DeleteProjectCommandHandler';
import { GetProjectQueryHandler } from './features/getproject/GetProjectQueryHandler';
import { GetProjectsQueryHandler } from './features/getprojects/GetProjectsQueryHandler';
import { UpdateProjectCommandHandler } from './features/updateproject/UpdateProjectCommandHandler';

@Module({
  imports: [CqrsModule, ProjectPersistenceModule, DeveloperPersistenceModule],
  providers: [
    CreateProjectCommandHandler,
    UpdateProjectCommandHandler,
    DeleteProjectCommandHandler,
    GetProjectQueryHandler,
    GetProjectsQueryHandler,
  ],
  exports: [CqrsModule],
})
export class ProjectModule {}
