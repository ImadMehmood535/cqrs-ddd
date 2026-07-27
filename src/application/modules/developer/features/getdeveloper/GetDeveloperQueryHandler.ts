import { Inject } from '@nestjs/common';
import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import {
  DEVELOPER_QUERIES,
  IDeveloperQueries,
} from '@infrastructure/queries/abstraction/IDeveloperQueries';
import { NotFoundError } from '@shared/errors/NotFoundError';
import { GetDeveloperQuery } from './GetDeveloperQuery';
import { GetDeveloperResponse } from './GetDeveloperResponse';

@QueryHandler(GetDeveloperQuery)
export class GetDeveloperQueryHandler implements IQueryHandler<
  GetDeveloperQuery,
  GetDeveloperResponse
> {
  constructor(
    @Inject(DEVELOPER_QUERIES)
    private readonly developerQueries: IDeveloperQueries,
  ) {}

  async execute(query: GetDeveloperQuery): Promise<GetDeveloperResponse> {
    const developer = await this.developerQueries.findById(query.id);

    if (!developer) {
      throw new NotFoundError(`Developer ${query.id} was not found.`);
    }

    return GetDeveloperResponse.from(developer);
  }
}
