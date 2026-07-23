import { Inject } from '@nestjs/common';
import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import {
  COUNTRY_REPOSITORY,
  ICountryRepository,
} from '@infrastructure/repositories/abstraction/ICountryRepository';
import { GetCitiesQuery } from './GetCitiesQuery';
import { GetCitiesResponse } from './GetCitiesResponse';

@QueryHandler(GetCitiesQuery)
export class GetCitiesQueryHandler implements IQueryHandler<
  GetCitiesQuery,
  GetCitiesResponse
> {
  constructor(
    @Inject(COUNTRY_REPOSITORY)
    private readonly countryRepository: ICountryRepository,
  ) {}

  async execute(): Promise<GetCitiesResponse> {
    const countries = await this.countryRepository.findAll();
    const cities = countries.flatMap((country) => [...country.cities]);

    return GetCitiesResponse.fromDomain(cities);
  }
}
