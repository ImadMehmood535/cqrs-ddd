import { Module } from '@nestjs/common';
import { CqrsModule } from '@nestjs/cqrs';
import { DeveloperPersistenceModule } from '@infrastructure/persistence/DeveloperPersistenceModule';
import { ProjectPersistenceModule } from '@infrastructure/persistence/ProjectPersistenceModule';
import { CreateDeveloperCommandHandler } from './features/createdeveloper/CreateDeveloperCommandHandler';
import { DeleteDeveloperCommandHandler } from './features/deletedeveloper/DeleteDeveloperCommandHandler';
import { GetDeveloperQueryHandler } from './features/getdeveloper/GetDeveloperQueryHandler';
import { GetDeveloperProjectsQueryHandler } from './features/getdeveloperprojects/GetDeveloperProjectsQueryHandler';
import { GetDevelopersQueryHandler } from './features/getdevelopers/GetDevelopersQueryHandler';
import { UpdateDeveloperCommandHandler } from './features/updatedeveloper/UpdateDeveloperCommandHandler';

@Module({
  imports: [CqrsModule, DeveloperPersistenceModule, ProjectPersistenceModule],
  providers: [
    CreateDeveloperCommandHandler,
    UpdateDeveloperCommandHandler,
    DeleteDeveloperCommandHandler,
    GetDeveloperQueryHandler,
    GetDevelopersQueryHandler,
    GetDeveloperProjectsQueryHandler,
  ],
  exports: [CqrsModule],
})
export class DeveloperModule {}
