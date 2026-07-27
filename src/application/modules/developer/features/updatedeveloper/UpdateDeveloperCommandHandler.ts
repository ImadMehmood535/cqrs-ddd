import { Inject } from '@nestjs/common';
import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import {
  DEVELOPER_REPOSITORY,
  IDeveloperRepository,
} from '@infrastructure/repositories/abstraction/IDeveloperRepository';
import { NotFoundError } from '@shared/errors/NotFoundError';
import { UpdateDeveloperCommand } from './UpdateDeveloperCommand';
import { UpdateDeveloperResponse } from './UpdateDeveloperResponse';

@CommandHandler(UpdateDeveloperCommand)
export class UpdateDeveloperCommandHandler implements ICommandHandler<
  UpdateDeveloperCommand,
  UpdateDeveloperResponse
> {
  constructor(
    @Inject(DEVELOPER_REPOSITORY)
    private readonly developerRepository: IDeveloperRepository,
  ) {}

  async execute(
    command: UpdateDeveloperCommand,
  ): Promise<UpdateDeveloperResponse> {
    const developer = await this.developerRepository.findById(command.id);

    if (!developer) {
      throw new NotFoundError(`Developer ${command.id} was not found.`);
    }

    developer.update({
      name: command.name,
      bio: command.bio,
      images: command.images,
      featured: command.featured,
      isActive: command.isActive,
    });

    await this.developerRepository.updateDeveloper(developer);
    return UpdateDeveloperResponse.fromDomain(developer);
  }
}
