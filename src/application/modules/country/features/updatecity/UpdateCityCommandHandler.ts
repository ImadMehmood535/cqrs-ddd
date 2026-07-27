import { Inject } from '@nestjs/common';
import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import {
  COUNTRY_REPOSITORY,
  ICountryRepository,
} from '@infrastructure/repositories/abstraction/ICountryRepository';
import { NotFoundError } from '@shared/errors/NotFoundError';
import { UpdateCityCommand } from './UpdateCityCommand';
import { UpdateCityResponse } from './UpdateCityResponse';

@CommandHandler(UpdateCityCommand)
export class UpdateCityCommandHandler implements ICommandHandler<
  UpdateCityCommand,
  UpdateCityResponse
> {
  constructor(
    @Inject(COUNTRY_REPOSITORY)
    private readonly countryRepository: ICountryRepository,
  ) {}

  async execute(command: UpdateCityCommand): Promise<UpdateCityResponse> {
    const country = await this.countryRepository.findById(command.countryId);

    if (!country) {
      throw new NotFoundError(`Country ${command.countryId} was not found.`);
    }

    // Each domain call is single-purpose; the handler sequences them.
    country.renameCity(command.cityId, command.name);
    const city = country.changeCityImageUrl(command.cityId, command.imageUrl);

    await this.countryRepository.updateCity(city);

    return UpdateCityResponse.fromDomain(city);
  }
}
