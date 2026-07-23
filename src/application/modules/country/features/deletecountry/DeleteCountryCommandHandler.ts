import { Inject } from '@nestjs/common';
import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import {
  COUNTRY_REPOSITORY,
  ICountryRepository,
} from '@infrastructure/repositories/abstraction/ICountryRepository';
import { NotFoundError } from '@shared/errors/NotFoundError';
import { DeleteCountryCommand } from './DeleteCountryCommand';
import { DeleteCountryResponse } from './DeleteCountryResponse';

@CommandHandler(DeleteCountryCommand)
export class DeleteCountryCommandHandler implements ICommandHandler<
  DeleteCountryCommand,
  DeleteCountryResponse
> {
  constructor(
    @Inject(COUNTRY_REPOSITORY)
    private readonly countryRepository: ICountryRepository,
  ) {}

  async execute(command: DeleteCountryCommand): Promise<DeleteCountryResponse> {
    const deleted = await this.countryRepository.delete(command.id);

    if (!deleted) {
      throw new NotFoundError(`Country ${command.id} was not found.`);
    }

    return DeleteCountryResponse.of(command.id, deleted);
  }
}
