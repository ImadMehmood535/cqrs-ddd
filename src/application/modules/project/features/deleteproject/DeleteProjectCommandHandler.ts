import { Inject } from '@nestjs/common';
import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import {
  PROJECT_REPOSITORY,
  IProjectRepository,
} from '@infrastructure/repositories/abstraction/IProjectRepository';
import { NotFoundError } from '@shared/errors/NotFoundError';
import { DeleteProjectCommand } from './DeleteProjectCommand';
import { DeleteProjectResponse } from './DeleteProjectResponse';

@CommandHandler(DeleteProjectCommand)
export class DeleteProjectCommandHandler implements ICommandHandler<
  DeleteProjectCommand,
  DeleteProjectResponse
> {
  constructor(
    @Inject(PROJECT_REPOSITORY)
    private readonly projectRepository: IProjectRepository,
  ) {}

  async execute(command: DeleteProjectCommand): Promise<DeleteProjectResponse> {
    const deleted = await this.projectRepository.delete(command.id);

    if (!deleted) {
      throw new NotFoundError(`Project ${command.id} was not found.`);
    }

    return DeleteProjectResponse.of(command.id, deleted);
  }
}
