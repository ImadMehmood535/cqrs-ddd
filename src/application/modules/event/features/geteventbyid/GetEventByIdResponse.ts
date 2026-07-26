import { ApiProperty } from '@nestjs/swagger';
import { EventDetailRecord } from '../../../../../infrastructure/queries/abstraction/IEventQueries';
import { ApiResponse } from '../../../../../shared/http/ApiResponse';
import { toDubaiTimeString } from '../../../../../shared/time/DubaiTime';
import { EventDetailPayload } from '../../EventPayload';

export const GET_EVENT_BY_ID_MESSAGE = 'Event retrieved successfully.';

export class GetEventByIdResponse extends ApiResponse<EventDetailRecord> {
  @ApiProperty({ type: EventDetailPayload })
  declare data: EventDetailRecord;

  static from(record: EventDetailRecord): GetEventByIdResponse {
    return new GetEventByIdResponse(
      200,
      {
        ...record,
        start_time: toDubaiTimeString(record.start_time),
        event_date: toDubaiTimeString(record.event_date),
      },
      GET_EVENT_BY_ID_MESSAGE,
    );
  }
}
