import { Inject } from '@nestjs/common';
import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import {
  EVENT_FORM_SYNC,
  IEventFormSync,
} from '../../../../../infrastructure/repositories/abstraction/IEventFormSync';
import {
  EVENT_REPOSITORY,
  IEventRepository,
} from '../../../../../infrastructure/repositories/abstraction/IEventRepository';
import { NotFoundError } from '../../../../../shared/errors/NotFoundError';
import { DeleteEventCommand } from './DeleteEventCommand';
import { DeleteEventResponse } from './DeleteEventResponse';

@CommandHandler(DeleteEventCommand)
export class DeleteEventCommandHandler implements ICommandHandler<
  DeleteEventCommand,
  DeleteEventResponse
> {
  constructor(
    @Inject(EVENT_REPOSITORY)
    private readonly eventRepository: IEventRepository,
    @Inject(EVENT_FORM_SYNC)
    private readonly eventFormSync: IEventFormSync,
  ) {}

  async execute(command: DeleteEventCommand): Promise<DeleteEventResponse> {
    const event = await this.eventRepository.findById(command.eventId);
    if (!event) {
      throw new NotFoundError('Event not found.');
    }

    // Soft delete: the row stays, its flag flips and its CTA is cleared.
    event.softDelete(command.userId);
    await this.eventRepository.update(event);

    // A deleted event deletes its linked RSVP form too.
    await this.eventFormSync.applyEventStatus(command.eventId, {
      isDeleted: 1,
      modifiedBy: command.userId,
    });

    return DeleteEventResponse.create();
  }
}
