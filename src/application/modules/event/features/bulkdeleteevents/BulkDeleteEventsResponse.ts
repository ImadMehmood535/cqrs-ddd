import { ApiProperty } from '@nestjs/swagger';
import { ApiResponse } from '../../../../../shared/http/ApiResponse';

export const BULK_DELETE_EVENTS_MESSAGE = 'Events deleted successfully.';

export class BulkDeleteEventsData {
  @ApiProperty({ example: 3, description: 'How many events were deleted.' })
  deletedCount!: number;
}

export class BulkDeleteEventsResponse extends ApiResponse<BulkDeleteEventsData> {
  @ApiProperty({ type: BulkDeleteEventsData })
  declare data: BulkDeleteEventsData;

  static from(deletedCount: number): BulkDeleteEventsResponse {
    return new BulkDeleteEventsResponse(
      200,
      { deletedCount },
      BULK_DELETE_EVENTS_MESSAGE,
    );
  }
}
