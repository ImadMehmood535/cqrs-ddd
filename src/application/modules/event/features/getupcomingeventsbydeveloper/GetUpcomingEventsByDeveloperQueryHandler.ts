import { Inject } from '@nestjs/common';
import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import {
  EVENT_QUERIES,
  EventRecord,
  IEventQueries,
} from '../../../../../infrastructure/queries/abstraction/IEventQueries';
import { DomainError } from '../../../../../shared/errors/DomainError';
import {
  combineDateAndTime,
  nowInDubai,
  toDubaiMomentAllowingBareTime,
} from '../../../../../shared/time/DubaiTime';
import { GetUpcomingEventsByDeveloperQuery } from './GetUpcomingEventsByDeveloperQuery';
import { GetUpcomingEventsByDeveloperResponse } from './GetUpcomingEventsByDeveloperResponse';

interface ScheduledEvent {
  payload: EventRecord;
  startsAt: number;
  dateAt: number;
}

@QueryHandler(GetUpcomingEventsByDeveloperQuery)
export class GetUpcomingEventsByDeveloperQueryHandler implements IQueryHandler<
  GetUpcomingEventsByDeveloperQuery,
  GetUpcomingEventsByDeveloperResponse
> {
  constructor(
    @Inject(EVENT_QUERIES)
    private readonly eventQueries: IEventQueries,
  ) {}

  async execute(
    query: GetUpcomingEventsByDeveloperQuery,
  ): Promise<GetUpcomingEventsByDeveloperResponse> {
    const developerName = decodeURIComponent(
      String(query.developerName ?? ''),
    ).trim();

    if (!developerName) {
      throw new DomainError('Developer name is required.');
    }

    const records =
      await this.eventQueries.listPublishedByDeveloper(developerName);
    const now = nowInDubai();
    const upcoming: ScheduledEvent[] = [];

    for (const record of records) {
      const eventDate = toDubaiMomentAllowingBareTime(record.event_date);
      // A row whose date cannot be read has no place on a schedule.
      if (!eventDate) continue;

      const startTime = toDubaiMomentAllowingBareTime(record.start_time);
      const startsAt = combineDateAndTime(eventDate, startTime);
      if (!startsAt.isSameOrAfter(now)) continue;

      upcoming.push({
        payload: {
          ...record,
          crousal_image: record.crousal_image ?? null,
          event_date: eventDate.format(),
          start_time: startTime ? startTime.format() : record.start_time,
        },
        dateAt: eventDate.valueOf(),
        startsAt: startTime ? startTime.valueOf() : 0,
      });
    }

    upcoming.sort((a, b) => a.dateAt - b.dateAt || a.startsAt - b.startsAt);

    return GetUpcomingEventsByDeveloperResponse.from(
      upcoming.map((entry) => entry.payload),
    );
  }
}
