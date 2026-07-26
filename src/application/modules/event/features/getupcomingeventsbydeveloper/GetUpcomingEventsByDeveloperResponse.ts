import { ApiProperty } from '@nestjs/swagger';
import { EventRecord } from '../../../../../infrastructure/queries/abstraction/IEventQueries';
import { ApiResponse } from '../../../../../shared/http/ApiResponse';
import { EventPayload } from '../../EventPayload';

export const GET_UPCOMING_EVENTS_BY_DEVELOPER_MESSAGE =
  'Upcoming developer events retrieved successfully.';

export class GetUpcomingEventsByDeveloperData {
  @ApiProperty({
    type: [EventPayload],
    description: 'Soonest first, by date then start time.',
  })
  events!: EventRecord[];
}

export class GetUpcomingEventsByDeveloperResponse extends ApiResponse<GetUpcomingEventsByDeveloperData> {
  @ApiProperty({ type: GetUpcomingEventsByDeveloperData })
  declare data: GetUpcomingEventsByDeveloperData;

  static from(events: EventRecord[]): GetUpcomingEventsByDeveloperResponse {
    return new GetUpcomingEventsByDeveloperResponse(
      200,
      { events },
      GET_UPCOMING_EVENTS_BY_DEVELOPER_MESSAGE,
    );
  }
}
