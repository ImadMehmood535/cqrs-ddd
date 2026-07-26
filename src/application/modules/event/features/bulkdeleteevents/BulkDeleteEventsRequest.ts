import { ApiProperty } from '@nestjs/swagger';
import { Allow } from 'class-validator';

export class BulkDeleteEventsRequest {
  // Kept loose (`@Allow`) on purpose: the "must be a non-empty array" rule is
  // enforced in the handler so it produces the legacy 403 envelope rather than a
  // framework validation error.
  @ApiProperty({ type: [Number], example: [12, 15, 20] })
  @Allow()
  event_ids?: unknown;
}
