import { Inject } from '@nestjs/common';
import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import {
  COUNTRY_QUERIES,
  ICountryQueries,
} from '@infrastructure/queries/abstraction/ICountryQueries';
import { GetCountriesQuery } from './GetCountriesQuery';
import { GetCountriesResponse } from './GetCountriesResponse';

@QueryHandler(GetCountriesQuery)
export class GetCountriesQueryHandler implements IQueryHandler<
  GetCountriesQuery,
  GetCountriesResponse
> {
  constructor(
    @Inject(COUNTRY_QUERIES)
    private readonly countryQueries: ICountryQueries,
  ) {}

  async execute(): Promise<GetCountriesResponse> {
    const countries = await this.countryQueries.findAll();
    return GetCountriesResponse.from(countries);
  }
}
