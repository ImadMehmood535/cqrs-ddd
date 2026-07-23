import { Inject } from '@nestjs/common';
import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import {
  COUNTRY_REPOSITORY,
  ICountryRepository,
} from '@infrastructure/repositories/abstraction/ICountryRepository';
import { NotFoundError } from '@shared/errors/NotFoundError';
import { RemoveCityCommand } from './RemoveCityCommand';
import { RemoveCityResponse } from './RemoveCityResponse';

@CommandHandler(RemoveCityCommand)
export class RemoveCityCommandHandler implements ICommandHandler<
  RemoveCityCommand,
  RemoveCityResponse
> {
  constructor(
    @Inject(COUNTRY_REPOSITORY)
    private readonly countryRepository: ICountryRepository,
  ) {}

  async execute(command: RemoveCityCommand): Promise<RemoveCityResponse> {
    const country = await this.countryRepository.findById(command.countryId);

    if (!country) {
      throw new NotFoundError(`Country ${command.countryId} was not found.`);
    }

    country.removeCity(command.cityId);
    await this.countryRepository.removeCity(command.countryId, command.cityId);

    return RemoveCityResponse.of(command.countryId, command.cityId);
  }
}
