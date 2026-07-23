import { Inject } from '@nestjs/common';
import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import {
  COUNTRY_QUERIES,
  ICountryQueries,
} from '@infrastructure/queries/abstraction/ICountryQueries';
import { NotFoundError } from '@shared/errors/NotFoundError';
import { GetCountryQuery } from './GetCountryQuery';
import { GetCountryResponse } from './GetCountryResponse';

@QueryHandler(GetCountryQuery)
export class GetCountryQueryHandler implements IQueryHandler<
  GetCountryQuery,
  GetCountryResponse
> {
  constructor(
    @Inject(COUNTRY_QUERIES)
    private readonly countryQueries: ICountryQueries,
  ) {}

  async execute(query: GetCountryQuery): Promise<GetCountryResponse> {
    const country = await this.countryQueries.findById(query.id);

    if (!country) {
      throw new NotFoundError(`Country ${query.id} was not found.`);
    }

    return GetCountryResponse.from(country);
  }
}
