import { ApiProperty } from '@nestjs/swagger';
import {
  EventDropdownPage,
  EventDropdownRecord,
} from '../../../../../infrastructure/queries/abstraction/IEventQueries';
import { ApiResponse } from '../../../../../shared/http/ApiResponse';
import { Pagination } from '../../../../../shared/http/QueryParams';

export const GET_EVENTS_DROPDOWN_MESSAGE = 'Events retrieved successfully.';

export class EventDropdownItem {
  @ApiProperty({ example: 12 })
  id!: number;

  @ApiProperty({ example: 'Broker Breakfast Briefing' })
  event_name!: string;
}

export class GetEventsDropdownPagination {
  @ApiProperty({ example: 42 })
  totalRecords!: number;

  @ApiProperty({ example: 3 })
  totalPages!: number;

  @ApiProperty({ example: 1 })
  page!: number;

  @ApiProperty({ example: 20 })
  limit!: number;
}

export class GetEventsDropdownData {
  @ApiProperty({ type: [EventDropdownItem] })
  events!: EventDropdownRecord[];

  @ApiProperty({ type: GetEventsDropdownPagination })
  pagination!: GetEventsDropdownPagination;
}

export class GetEventsDropdownResponse extends ApiResponse<GetEventsDropdownData> {
  @ApiProperty({ type: GetEventsDropdownData })
  declare data: GetEventsDropdownData;

  static from(
    page: EventDropdownPage,
    pagination: Pagination,
  ): GetEventsDropdownResponse {
    return new GetEventsDropdownResponse(
      200,
      {
        events: page.records,
        pagination: {
          totalRecords: page.totalRecords,
          totalPages: Math.ceil(page.totalRecords / pagination.limit) || 1,
          page: pagination.page,
          limit: pagination.limit,
        },
      },
      GET_EVENTS_DROPDOWN_MESSAGE,
    );
  }
}
