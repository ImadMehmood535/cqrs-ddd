import { Inject } from '@nestjs/common';
import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { Country } from '@domain/aggregates/CountryAggregate/Country';
import {
  COUNTRY_REPOSITORY,
  ICountryRepository,
} from '@infrastructure/repositories/abstraction/ICountryRepository';
import { ConflictError } from '@shared/errors/ConflictError';
import { CreateCountryCommand } from './CreateCountryCommand';
import { CreateCountryResponse } from './CreateCountryResponse';

@CommandHandler(CreateCountryCommand)
export class CreateCountryCommandHandler implements ICommandHandler<
  CreateCountryCommand,
  CreateCountryResponse
> {
  constructor(
    @Inject(COUNTRY_REPOSITORY)
    private readonly countryRepository: ICountryRepository,
  ) {}

  async execute(command: CreateCountryCommand): Promise<CreateCountryResponse> {
    const country = Country.create(command.name, command.imageUrl);

    if (await this.countryRepository.existsByName(country.name)) {
      throw new ConflictError(`Country "${country.name}" already exists.`);
    }

    const saved = await this.countryRepository.save(country);
    return CreateCountryResponse.fromDomain(saved);
  }
}
