import { Inject } from '@nestjs/common';
import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import {
  COUNTRY_REPOSITORY,
  ICountryRepository,
} from '@infrastructure/repositories/abstraction/ICountryRepository';
import { ConflictError } from '@shared/errors/ConflictError';
import { NotFoundError } from '@shared/errors/NotFoundError';
import { UpdateCountryCommand } from './UpdateCountryCommand';
import { UpdateCountryResponse } from './UpdateCountryResponse';

@CommandHandler(UpdateCountryCommand)
export class UpdateCountryCommandHandler implements ICommandHandler<
  UpdateCountryCommand,
  UpdateCountryResponse
> {
  constructor(
    @Inject(COUNTRY_REPOSITORY)
    private readonly countryRepository: ICountryRepository,
  ) {}

  async execute(command: UpdateCountryCommand): Promise<UpdateCountryResponse> {
    const country = await this.countryRepository.findById(command.id);

    if (!country) {
      throw new NotFoundError(`Country ${command.id} was not found.`);
    }

    // Check uniqueness (excluding self) before mutating — no rollback.
    if (await this.countryRepository.existsByName(command.name, command.id)) {
      throw new ConflictError(
        `Country "${command.name.trim()}" already exists.`,
      );
    }

    country.rename(command.name);
    country.changeImageUrl(command.imageUrl);
    await this.countryRepository.updateCountry(country);

    return UpdateCountryResponse.fromDomain(country);
  }
}
