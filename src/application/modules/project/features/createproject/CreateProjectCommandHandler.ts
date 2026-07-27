import { Inject } from '@nestjs/common';
import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { Project } from '@domain/aggregates/ProjectAggregate/Project';
import {
  DEVELOPER_REPOSITORY,
  IDeveloperRepository,
} from '@infrastructure/repositories/abstraction/IDeveloperRepository';
import {
  PROJECT_REPOSITORY,
  IProjectRepository,
} from '@infrastructure/repositories/abstraction/IProjectRepository';
import { ConflictError } from '@shared/errors/ConflictError';
import { NotFoundError } from '@shared/errors/NotFoundError';
import { CreateProjectCommand } from './CreateProjectCommand';
import { CreateProjectResponse } from './CreateProjectResponse';

@CommandHandler(CreateProjectCommand)
export class CreateProjectCommandHandler implements ICommandHandler<
  CreateProjectCommand,
  CreateProjectResponse
> {
  constructor(
    @Inject(PROJECT_REPOSITORY)
    private readonly projectRepository: IProjectRepository,
    @Inject(DEVELOPER_REPOSITORY)
    private readonly developerRepository: IDeveloperRepository,
  ) {}

  async execute(command: CreateProjectCommand): Promise<CreateProjectResponse> {
    const project = Project.create(command.props);

    // A project references the Developer aggregate — it must exist.
    const developer = await this.developerRepository.findById(
      project.developerId,
    );
    if (!developer) {
      throw new NotFoundError(
        `Developer ${project.developerId} was not found.`,
      );
    }

    if (await this.projectRepository.existsBySlug(project.slug)) {
      throw new ConflictError(`Project slug "${project.slug}" already exists.`);
    }

    const saved = await this.projectRepository.save(project);
    return CreateProjectResponse.fromDomain(saved);
  }
}
