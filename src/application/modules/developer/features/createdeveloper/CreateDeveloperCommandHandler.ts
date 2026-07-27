import { Inject } from '@nestjs/common';
import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { Developer } from '@domain/aggregates/DeveloperAggregate/Developer';
import {
  DEVELOPER_REPOSITORY,
  IDeveloperRepository,
} from '@infrastructure/repositories/abstraction/IDeveloperRepository';
import { CreateDeveloperCommand } from './CreateDeveloperCommand';
import { CreateDeveloperResponse } from './CreateDeveloperResponse';

@CommandHandler(CreateDeveloperCommand)
export class CreateDeveloperCommandHandler implements ICommandHandler<
  CreateDeveloperCommand,
  CreateDeveloperResponse
> {
  constructor(
    @Inject(DEVELOPER_REPOSITORY)
    private readonly developerRepository: IDeveloperRepository,
  ) {}

  async execute(
    command: CreateDeveloperCommand,
  ): Promise<CreateDeveloperResponse> {
    const developer = Developer.create({
      name: command.name,
      bio: command.bio,
      images: command.images,
      featured: command.featured,
      isActive: command.isActive,
    });

    const saved = await this.developerRepository.save(developer);
    return CreateDeveloperResponse.fromDomain(saved);
  }
}
