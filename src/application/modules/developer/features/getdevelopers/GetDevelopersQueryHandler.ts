import { Inject } from '@nestjs/common';
import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import {
  DEVELOPER_QUERIES,
  IDeveloperQueries,
} from '@infrastructure/queries/abstraction/IDeveloperQueries';
import { GetDevelopersQuery } from './GetDevelopersQuery';
import { GetDevelopersResponse } from './GetDevelopersResponse';

@QueryHandler(GetDevelopersQuery)
export class GetDevelopersQueryHandler implements IQueryHandler<
  GetDevelopersQuery,
  GetDevelopersResponse
> {
  constructor(
    @Inject(DEVELOPER_QUERIES)
    private readonly developerQueries: IDeveloperQueries,
  ) {}

  async execute(): Promise<GetDevelopersResponse> {
    const developers = await this.developerQueries.findAll();
    return GetDevelopersResponse.from(developers);
  }
}
