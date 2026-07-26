import { ApiProperty } from '@nestjs/swagger';
import { EventRecord } from '../../../../../infrastructure/queries/abstraction/IEventQueries';
import { ApiResponse } from '../../../../../shared/http/ApiResponse';
import { PeriodEventPayload } from '../../EventPayload';

export const GET_EVENTS_BY_PERIOD_MESSAGE = 'Events retrieved successfully.';

/** A listed event, carrying the project it belongs to. */
export type PeriodEvent = EventRecord & { project_details: unknown };

export class EventsByDateGroup {
  @ApiProperty({ example: '2026-05-19', description: 'Dubai calendar date.' })
  eventDate!: string;

  @ApiProperty({ type: [PeriodEventPayload] })
  events!: PeriodEvent[];
}

export class GetEventsByPeriodData {
  @ApiProperty({
    type: [EventsByDateGroup],
    description: 'Events inside the requested period, newest date first.',
  })
  eventsByPeriod!: EventsByDateGroup[];

  @ApiProperty({
    type: [PeriodEventPayload],
    description:
      'Every live event still to come, ignoring the period: featured ones first, then the rest.',
  })
  eventsHighlights!: PeriodEvent[];
}

export class GetEventsByPeriodResponse extends ApiResponse<GetEventsByPeriodData> {
  @ApiProperty({ type: GetEventsByPeriodData })
  declare data: GetEventsByPeriodData;

  static from(
    eventsByPeriod: EventsByDateGroup[],
    eventsHighlights: PeriodEvent[],
  ): GetEventsByPeriodResponse {
    return new GetEventsByPeriodResponse(
      200,
      { eventsByPeriod, eventsHighlights },
      GET_EVENTS_BY_PERIOD_MESSAGE,
    );
  }
}
