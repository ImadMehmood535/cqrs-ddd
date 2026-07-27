import { Inject } from '@nestjs/common';
import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import {
  PROJECT_QUERIES,
  IProjectQueries,
} from '@infrastructure/queries/abstraction/IProjectQueries';
import { GetProjectsQuery } from './GetProjectsQuery';
import { GetProjectsResponse } from './GetProjectsResponse';

@QueryHandler(GetProjectsQuery)
export class GetProjectsQueryHandler implements IQueryHandler<
  GetProjectsQuery,
  GetProjectsResponse
> {
  constructor(
    @Inject(PROJECT_QUERIES)
    private readonly projectQueries: IProjectQueries,
  ) {}

  async execute(): Promise<GetProjectsResponse> {
    const projects = await this.projectQueries.findAll();
    return GetProjectsResponse.from(projects);
  }
}
