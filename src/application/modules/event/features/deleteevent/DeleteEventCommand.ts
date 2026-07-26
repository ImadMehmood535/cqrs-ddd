import { ICommand } from '@nestjs/cqrs';

export class DeleteEventCommand implements ICommand {
  constructor(
    public readonly eventId: string,
    /** Authenticated user, recorded against the soft delete. */
    public readonly userId: number,
  ) {}
}
