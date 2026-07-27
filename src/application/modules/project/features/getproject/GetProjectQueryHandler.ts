import { Inject } from '@nestjs/common';
import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import {
  PROJECT_QUERIES,
  IProjectQueries,
} from '@infrastructure/queries/abstraction/IProjectQueries';
import { NotFoundError } from '@shared/errors/NotFoundError';
import { GetProjectQuery } from './GetProjectQuery';
import { GetProjectResponse } from './GetProjectResponse';

@QueryHandler(GetProjectQuery)
export class GetProjectQueryHandler implements IQueryHandler<
  GetProjectQuery,
  GetProjectResponse
> {
  constructor(
    @Inject(PROJECT_QUERIES)
    private readonly projectQueries: IProjectQueries,
  ) {}

  async execute(query: GetProjectQuery): Promise<GetProjectResponse> {
    const project = await this.projectQueries.findById(query.id);

    if (!project) {
      throw new NotFoundError(`Project ${query.id} was not found.`);
    }

    return GetProjectResponse.from(project);
  }
}
