import { Inject } from '@nestjs/common';
import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import {
  AMENITY_QUERIES,
  IAmenityQueries,
} from '../../../../../infrastructure/queries/abstraction/IAmenityQueries';
import { GetAmenitiesQuery } from './GetAmenitiesQuery';
import { GetAmenitiesResponse } from './GetAmenitiesResponse';

@QueryHandler(GetAmenitiesQuery)
export class GetAmenitiesQueryHandler implements IQueryHandler<
  GetAmenitiesQuery,
  GetAmenitiesResponse
> {
  constructor(
    @Inject(AMENITY_QUERIES)
    private readonly amenityQueries: IAmenityQueries,
  ) {}

  async execute(): Promise<GetAmenitiesResponse> {
    const amenities = await this.amenityQueries.findAll();
    return GetAmenitiesResponse.from(amenities);
  }
}
