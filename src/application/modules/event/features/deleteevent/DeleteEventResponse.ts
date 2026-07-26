import { ApiProperty } from '@nestjs/swagger';
import { ApiResponse } from '../../../../../shared/http/ApiResponse';

export const DELETE_EVENT_MESSAGE = 'Event deleted successfully.';

export class DeleteEventResponse extends ApiResponse<null> {
  @ApiProperty({ nullable: true, example: null })
  declare data: null;

  static create(): DeleteEventResponse {
    return new DeleteEventResponse(200, null, DELETE_EVENT_MESSAGE);
  }
}
