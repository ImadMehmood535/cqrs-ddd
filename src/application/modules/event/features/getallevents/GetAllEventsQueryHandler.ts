import { Inject } from '@nestjs/common';
import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import {
  EVENT_QUERIES,
  IEventQueries,
} from '../../../../../infrastructure/queries/abstraction/IEventQueries';
import { parsePagination } from '../../../../../shared/http/QueryParams';
import { GetAllEventsQuery } from './GetAllEventsQuery';
import { GetAllEventsResponse } from './GetAllEventsResponse';

// The admin listing pages in tens and, unlike the dropdown, accepts any limit.
const PAGINATION_LIMITS = {
  defaultLimit: 10,
  maxLimit: Number.POSITIVE_INFINITY,
};

@QueryHandler(GetAllEventsQuery)
export class GetAllEventsQueryHandler implements IQueryHandler<
  GetAllEventsQuery,
  GetAllEventsResponse
> {
  constructor(
    @Inject(EVENT_QUERIES)
    private readonly eventQueries: IEventQueries,
  ) {}

  async execute(query: GetAllEventsQuery): Promise<GetAllEventsResponse> {
    const pagination = parsePagination(
      query.page,
      query.limit,
      PAGINATION_LIMITS,
    );
    const search = typeof query.search === 'string' ? query.search.trim() : '';

    const page = await this.eventQueries.listForAdmin({
      search,
      limit: pagination.limit,
      offset: pagination.offset,
    });

    return GetAllEventsResponse.from(page, pagination);
  }
}
