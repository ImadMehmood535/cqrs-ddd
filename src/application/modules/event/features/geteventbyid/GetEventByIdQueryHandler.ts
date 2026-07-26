import { Inject } from '@nestjs/common';
import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import {
  EVENT_QUERIES,
  IEventQueries,
} from '../../../../../infrastructure/queries/abstraction/IEventQueries';
import { NotFoundError } from '../../../../../shared/errors/NotFoundError';
import { GetEventByIdQuery } from './GetEventByIdQuery';
import { GetEventByIdResponse } from './GetEventByIdResponse';

@QueryHandler(GetEventByIdQuery)
export class GetEventByIdQueryHandler implements IQueryHandler<
  GetEventByIdQuery,
  GetEventByIdResponse
> {
  constructor(
    @Inject(EVENT_QUERIES)
    private readonly eventQueries: IEventQueries,
  ) {}

  async execute(query: GetEventByIdQuery): Promise<GetEventByIdResponse> {
    const record = await this.eventQueries.findDetailById(query.eventId);

    if (!record) {
      throw new NotFoundError('Event not found.');
    }

    return GetEventByIdResponse.from(record);
  }
}
