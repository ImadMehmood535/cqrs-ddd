import { Inject } from '@nestjs/common';
import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import {
  DEVELOPER_QUERIES,
  IDeveloperQueries,
} from '@infrastructure/queries/abstraction/IDeveloperQueries';
import {
  PROJECT_QUERIES,
  IProjectQueries,
} from '@infrastructure/queries/abstraction/IProjectQueries';
import { NotFoundError } from '@shared/errors/NotFoundError';
import { GetDeveloperProjectsQuery } from './GetDeveloperProjectsQuery';
import { GetDeveloperProjectsResponse } from './GetDeveloperProjectsResponse';

@QueryHandler(GetDeveloperProjectsQuery)
export class GetDeveloperProjectsQueryHandler implements IQueryHandler<
  GetDeveloperProjectsQuery,
  GetDeveloperProjectsResponse
> {
  constructor(
    @Inject(DEVELOPER_QUERIES)
    private readonly developerQueries: IDeveloperQueries,
    @Inject(PROJECT_QUERIES)
    private readonly projectQueries: IProjectQueries,
  ) {}

  async execute(
    query: GetDeveloperProjectsQuery,
  ): Promise<GetDeveloperProjectsResponse> {
    const developer = await this.developerQueries.findById(query.developerId);
    if (!developer) {
      throw new NotFoundError(`Developer ${query.developerId} was not found.`);
    }

    const projects = await this.projectQueries.findByDeveloperId(
      query.developerId,
    );
    return GetDeveloperProjectsResponse.from(query.developerId, projects);
  }
}
