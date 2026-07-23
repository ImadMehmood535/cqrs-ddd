import { Inject } from '@nestjs/common';
import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import {
  COUNTRY_REPOSITORY,
  ICountryRepository,
} from '@infrastructure/repositories/abstraction/ICountryRepository';
import { NotFoundError } from '@shared/errors/NotFoundError';
import { AddCityCommand } from './AddCityCommand';
import { AddCityResponse } from './AddCityResponse';

@CommandHandler(AddCityCommand)
export class AddCityCommandHandler implements ICommandHandler<
  AddCityCommand,
  AddCityResponse
> {
  constructor(
    @Inject(COUNTRY_REPOSITORY)
    private readonly countryRepository: ICountryRepository,
  ) {}

  async execute(command: AddCityCommand): Promise<AddCityResponse> {
    const country = await this.countryRepository.findById(command.countryId);

    if (!country) {
      throw new NotFoundError(`Country ${command.countryId} was not found.`);
    }

    const city = country.addCity(command.name, command.imageUrl);
    const saved = await this.countryRepository.insertCity(city);

    return AddCityResponse.from(saved);
  }
}
