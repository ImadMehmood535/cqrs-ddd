import { Inject } from '@nestjs/common';
import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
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
import { UpdateProjectCommand } from './UpdateProjectCommand';
import { UpdateProjectResponse } from './UpdateProjectResponse';

@CommandHandler(UpdateProjectCommand)
export class UpdateProjectCommandHandler implements ICommandHandler<
  UpdateProjectCommand,
  UpdateProjectResponse
> {
  constructor(
    @Inject(PROJECT_REPOSITORY)
    private readonly projectRepository: IProjectRepository,
    @Inject(DEVELOPER_REPOSITORY)
    private readonly developerRepository: IDeveloperRepository,
  ) {}

  async execute(command: UpdateProjectCommand): Promise<UpdateProjectResponse> {
    const project = await this.projectRepository.findById(command.id);

    if (!project) {
      throw new NotFoundError(`Project ${command.id} was not found.`);
    }

    // The referenced Developer aggregate must exist.
    const developer = await this.developerRepository.findById(
      command.props.developerId,
    );
    if (!developer) {
      throw new NotFoundError(
        `Developer ${command.props.developerId} was not found.`,
      );
    }

    // Check slug uniqueness (excluding self) before mutating — no rollback.
    if (
      await this.projectRepository.existsBySlug(command.props.slug, command.id)
    ) {
      throw new ConflictError(
        `Project slug "${command.props.slug.trim()}" already exists.`,
      );
    }

    project.update(command.props);
    await this.projectRepository.updateProject(project);

    return UpdateProjectResponse.fromDomain(project);
  }
}
