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
import { DeleteDeveloperCommand } from './DeleteDeveloperCommand';
import { DeleteDeveloperResponse } from './DeleteDeveloperResponse';

@CommandHandler(DeleteDeveloperCommand)
export class DeleteDeveloperCommandHandler implements ICommandHandler<
  DeleteDeveloperCommand,
  DeleteDeveloperResponse
> {
  constructor(
    @Inject(DEVELOPER_REPOSITORY)
    private readonly developerRepository: IDeveloperRepository,
    @Inject(PROJECT_REPOSITORY)
    private readonly projectRepository: IProjectRepository,
  ) {}

  async execute(
    command: DeleteDeveloperCommand,
  ): Promise<DeleteDeveloperResponse> {
    // A developer that still owns projects cannot be deleted.
    if (await this.projectRepository.existsByDeveloperId(command.id)) {
      throw new ConflictError(
        `Developer ${command.id} has projects and cannot be deleted.`,
      );
    }

    const deleted = await this.developerRepository.delete(command.id);

    if (!deleted) {
      throw new NotFoundError(`Developer ${command.id} was not found.`);
    }

    return DeleteDeveloperResponse.of(command.id, deleted);
  }
}
