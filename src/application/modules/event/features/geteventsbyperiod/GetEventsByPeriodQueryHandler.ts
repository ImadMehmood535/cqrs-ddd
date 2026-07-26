import { Inject } from '@nestjs/common';
import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import {
  IProjectDetailsClient,
  PROJECT_DETAILS_CLIENT,
} from '../../../../../infrastructure/http/abstraction/IProjectDetailsClient';
import {
  EVENT_QUERIES,
  EventDateRange,
  EventRecord,
  IEventQueries,
} from '../../../../../infrastructure/queries/abstraction/IEventQueries';
import {
  combineDateAndTime,
  DATE_ONLY_FORMAT,
  DubaiMoment,
  nowInDubai,
  rawDateKey,
  toDubaiMoment,
} from '../../../../../shared/time/DubaiTime';
import { calculateDateRange, normalizePeriod } from './EventPeriod';
import { GetEventsByPeriodQuery } from './GetEventsByPeriodQuery';
import {
  EventsByDateGroup,
  GetEventsByPeriodResponse,
  PeriodEvent,
} from './GetEventsByPeriodResponse';

/** An event with the instants it is ordered by kept alongside it. */
interface TimedEvent {
  event: PeriodEvent;
  dateAt: number;
  startsAt: number;
}

const featuredFirst = (a: TimedEvent, b: TimedEvent): number =>
  Number(Boolean(b.event.is_featured)) - Number(Boolean(a.event.is_featured));

const newestFirst = (a: TimedEvent, b: TimedEvent): number =>
  b.dateAt - a.dateAt || b.startsAt - a.startsAt;

@QueryHandler(GetEventsByPeriodQuery)
export class GetEventsByPeriodQueryHandler implements IQueryHandler<
  GetEventsByPeriodQuery,
  GetEventsByPeriodResponse
> {
  constructor(
    @Inject(EVENT_QUERIES)
    private readonly eventQueries: IEventQueries,
    @Inject(PROJECT_DETAILS_CLIENT)
    private readonly projectDetails: IProjectDetailsClient,
  ) {}

  async execute(
    query: GetEventsByPeriodQuery,
  ): Promise<GetEventsByPeriodResponse> {
    const period = normalizePeriod(query.period);
    const range = calculateDateRange(period, query.date);

    // Two reads: the requested window, and everything still to come. The
    // highlights list deliberately ignores the period. The query is narrowed by
    // the UTC bounds; the fetched rows are then re-checked against the Dubai
    // bounds below.
    const [windowed, live] = await Promise.all([
      this.eventQueries.listPublished(range?.sql),
      this.eventQueries.listPublished(),
    ]);

    const eventsByPeriod = this.groupByDate(
      this.withinRange(windowed, range?.dubai ?? null),
    );
    const eventsHighlights = this.toHighlights(live);

    await this.attachProjectDetails(
      [...eventsByPeriod.flatMap((group) => group.events), ...eventsHighlights],
      query.authorization,
    );

    return GetEventsByPeriodResponse.from(eventsByPeriod, eventsHighlights);
  }

  /**
   * Re-checks the window against each event's Dubai date. The SQL filter compares
   * a text column through DATE(), so the rows it returns are only approximately
   * in range.
   */
  private withinRange(
    records: EventRecord[],
    range: EventDateRange | null,
  ): EventRecord[] {
    if (!range) return records;

    return records.filter((record) => {
      const eventDate = toDubaiMoment(record.event_date);
      if (!eventDate) return false;

      const dateKey = eventDate.format(DATE_ONLY_FORMAT);
      return dateKey >= range.from && dateKey <= range.to;
    });
  }

  private groupByDate(records: EventRecord[]): EventsByDateGroup[] {
    const groups = new Map<string, TimedEvent[]>();

    for (const record of records) {
      // An event with no date cannot be placed on the calendar.
      if (!record.event_date) continue;

      const eventDate = toDubaiMoment(record.event_date);
      const startTime = toDubaiMoment(record.start_time);
      const dateKey = eventDate
        ? eventDate.format(DATE_ONLY_FORMAT)
        : rawDateKey(record.event_date);

      const entries = groups.get(dateKey) ?? [];
      entries.push(this.toTimedEvent(record, eventDate, startTime));
      groups.set(dateKey, entries);
    }

    // Newest date first, and inside a date the featured events lead.
    return [...groups.entries()]
      .sort(([a], [b]) => (a < b ? 1 : a > b ? -1 : 0))
      .map(([eventDate, entries]) => ({
        eventDate,
        events: entries
          .sort((a, b) => featuredFirst(a, b) || b.startsAt - a.startsAt)
          .map((entry) => entry.event),
      }));
  }

  private toHighlights(records: EventRecord[]): PeriodEvent[] {
    const now = nowInDubai();
    const featured: TimedEvent[] = [];
    const rest: TimedEvent[] = [];

    for (const record of records) {
      if (!record.event_date) continue;

      const eventDate = toDubaiMoment(record.event_date);
      if (!eventDate) continue;

      const startTime = toDubaiMoment(record.start_time);
      if (!combineDateAndTime(eventDate, startTime).isSameOrAfter(now))
        continue;

      const entry = this.toTimedEvent(record, eventDate, startTime);
      (record.is_featured === true ? featured : rest).push(entry);
    }

    featured.sort(newestFirst);
    rest.sort(newestFirst);

    return [...featured, ...rest].map((entry) => entry.event);
  }

  private toTimedEvent(
    record: EventRecord,
    eventDate: DubaiMoment | null,
    startTime: DubaiMoment | null,
  ): TimedEvent {
    return {
      event: {
        ...record,
        crousal_image: record.crousal_image ?? null,
        start_time: startTime ? startTime.format() : record.start_time,
        event_date: eventDate ? eventDate.format() : record.event_date,
        project_details: null,
      },
      dateAt: eventDate ? eventDate.valueOf() : 0,
      startsAt: startTime ? startTime.valueOf() : 0,
    };
  }

  /**
   * Looks each distinct project up once and hangs the result off every event that
   * names it. Names are sent untrimmed: the projects service matches exactly.
   */
  private async attachProjectDetails(
    events: PeriodEvent[],
    authorization?: string,
  ): Promise<void> {
    const projectNames = new Set<string>();
    for (const event of events) {
      if (event.project && String(event.project).trim()) {
        projectNames.add(String(event.project));
      }
    }

    if (!projectNames.size) return;

    const detailsByName = new Map<string, unknown>();
    await Promise.all(
      [...projectNames].map(async (projectName) => {
        detailsByName.set(
          projectName,
          await this.projectDetails.findByName(projectName, authorization),
        );
      }),
    );

    for (const event of events) {
      const projectName = event.project ? String(event.project) : '';
      event.project_details = projectName.trim()
        ? (detailsByName.get(projectName) ?? null)
        : null;
    }
  }
}
