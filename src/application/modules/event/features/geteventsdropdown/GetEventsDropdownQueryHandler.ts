import { Inject } from '@nestjs/common';
import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import {
  EVENT_QUERIES,
  IEventQueries,
} from '../../../../../infrastructure/queries/abstraction/IEventQueries';
import {
  normalizeSearchTerm,
  parseBoolQuery,
  parsePagination,
} from '../../../../../shared/http/QueryParams';
import { GetEventsDropdownQuery } from './GetEventsDropdownQuery';
import { GetEventsDropdownResponse } from './GetEventsDropdownResponse';

@QueryHandler(GetEventsDropdownQuery)
export class GetEventsDropdownQueryHandler implements IQueryHandler<
  GetEventsDropdownQuery,
  GetEventsDropdownResponse
> {
  constructor(
    @Inject(EVENT_QUERIES)
    private readonly eventQueries: IEventQueries,
  ) {}

  async execute(
    query: GetEventsDropdownQuery,
  ): Promise<GetEventsDropdownResponse> {
    const pagination = parsePagination(query.page, query.limit);

    const page = await this.eventQueries.listForDropdown({
      search: normalizeSearchTerm(query.search),
      excludeWithForm: parseBoolQuery(query.excludeWithForm),
      limit: pagination.limit,
      offset: pagination.offset,
    });

    return GetEventsDropdownResponse.from(page, pagination);
  }
}
