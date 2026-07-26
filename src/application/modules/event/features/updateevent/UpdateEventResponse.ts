import { ApiProperty } from '@nestjs/swagger';
import { UpdatedEventRecord } from '../../../../../infrastructure/queries/abstraction/IEventQueries';
import { ApiResponse } from '../../../../../shared/http/ApiResponse';
import { UpdatedEventPayload } from '../../EventPayload';

export const UPDATE_EVENT_MESSAGE = 'Event updated successfully.';

export class UpdateEventResponse extends ApiResponse<UpdatedEventRecord> {
  @ApiProperty({ type: UpdatedEventPayload })
  declare data: UpdatedEventRecord;

  static from(record: UpdatedEventRecord): UpdateEventResponse {
    return new UpdateEventResponse(200, record, UPDATE_EVENT_MESSAGE);
  }
}
