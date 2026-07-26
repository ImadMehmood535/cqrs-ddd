import { ICommand } from '@nestjs/cqrs';

export class BulkDeleteEventsCommand implements ICommand {
  constructor(
    public readonly eventIds: unknown,
    /** Authenticated user, recorded against the soft deletes. */
    public readonly userId: number,
  ) {}
}
