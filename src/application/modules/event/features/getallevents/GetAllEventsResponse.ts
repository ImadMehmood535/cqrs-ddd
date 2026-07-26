import { ApiProperty } from '@nestjs/swagger';
import {
  EventPage,
  EventRecord,
} from '../../../../../infrastructure/queries/abstraction/IEventQueries';
import { ApiResponse } from '../../../../../shared/http/ApiResponse';
import { Pagination } from '../../../../../shared/http/QueryParams';
import { toDubaiTimeString } from '../../../../../shared/time/DubaiTime';
import { EventPayload } from '../../EventPayload';

export const GET_ALL_EVENTS_MESSAGE = 'Events retrieved successfully.';

export class GetAllEventsPagination {
  @ApiProperty({ example: 42 })
  totalRecords!: number;

  @ApiProperty({ example: 30, description: 'Active and published.' })
  totalActive!: number;

  @ApiProperty({
    example: 8,
    description: 'Inactive, whatever their publish state.',
  })
  totalInactive!: number;

  @ApiProperty({ example: 4, description: 'Unpublished drafts.' })
  totalDraft!: number;

  @ApiProperty({ example: 5 })
  totalPages!: number;

  @ApiProperty({ example: 1 })
  page!: number;

  @ApiProperty({ example: 10 })
  limit!: number;
}

export class GetAllEventsData {
  @ApiProperty({ type: [EventPayload] })
  events!: EventRecord[];

  @ApiProperty({ type: GetAllEventsPagination })
  pagination!: GetAllEventsPagination;
}

export class GetAllEventsResponse extends ApiResponse<GetAllEventsData> {
  @ApiProperty({ type: GetAllEventsData })
  declare data: GetAllEventsData;

  static from(page: EventPage, pagination: Pagination): GetAllEventsResponse {
    const events = page.records.map((record) => ({
      ...record,
      // JSON omits undefined, and this column is newer than some rows.
      crousal_image: record.crousal_image ?? null,
      start_time: toDubaiTimeString(record.start_time),
      event_date: toDubaiTimeString(record.event_date),
    }));

    return new GetAllEventsResponse(
      200,
      {
        events,
        pagination: {
          totalRecords: page.totalRecords,
          totalActive: page.totalActive,
          totalInactive: page.totalInactive,
          totalDraft: page.totalDraft,
          totalPages: Math.ceil(page.totalRecords / pagination.limit) || 1,
          page: pagination.page,
          limit: pagination.limit,
        },
      },
      GET_ALL_EVENTS_MESSAGE,
    );
  }
}
