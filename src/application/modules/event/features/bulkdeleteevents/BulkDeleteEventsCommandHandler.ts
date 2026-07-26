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
import { DomainError } from '../../../../../shared/errors/DomainError';
import { NotFoundError } from '../../../../../shared/errors/NotFoundError';
import { BulkDeleteEventsCommand } from './BulkDeleteEventsCommand';
import { BulkDeleteEventsResponse } from './BulkDeleteEventsResponse';

@CommandHandler(BulkDeleteEventsCommand)
export class BulkDeleteEventsCommandHandler implements ICommandHandler<
  BulkDeleteEventsCommand,
  BulkDeleteEventsResponse
> {
  constructor(
    @Inject(EVENT_REPOSITORY)
    private readonly eventRepository: IEventRepository,
    @Inject(EVENT_FORM_SYNC)
    private readonly eventFormSync: IEventFormSync,
  ) {}

  async execute(
    command: BulkDeleteEventsCommand,
  ): Promise<BulkDeleteEventsResponse> {
    const eventIds = command.eventIds;

    if (!Array.isArray(eventIds) || eventIds.length === 0) {
      throw new DomainError('Event ids are required.');
    }

    // Only rows that were still live count; already-deleted ids change nothing.
    const deletedCount = await this.eventRepository.softDeleteMany(
      eventIds as (string | number)[],
      command.userId,
    );

    if (deletedCount === 0) {
      throw new NotFoundError('No events found to delete.');
    }

    await this.eventFormSync.softDeleteForEvents(
      eventIds as (string | number)[],
      command.userId,
    );

    return BulkDeleteEventsResponse.from(deletedCount);
  }
}
