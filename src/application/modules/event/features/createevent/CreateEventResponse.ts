import { ApiProperty } from '@nestjs/swagger';
import { EventRecord } from '../../../../../infrastructure/queries/abstraction/IEventQueries';
import { ApiResponse } from '../../../../../shared/http/ApiResponse';
import { EventPayload } from '../../EventPayload';

export const CREATE_EVENT_MESSAGE = 'Event created successfully.';

export class CreateEventResponse extends ApiResponse<EventRecord> {
  @ApiProperty({ type: EventPayload })
  declare data: EventRecord;

  static from(record: EventRecord): CreateEventResponse {
    return new CreateEventResponse(200, record, CREATE_EVENT_MESSAGE);
  }
}
