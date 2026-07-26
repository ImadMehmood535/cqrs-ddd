import { EventDateRange } from '../../../../../infrastructure/queries/abstraction/IEventQueries';
import {
  DATE_ONLY_FORMAT,
  DubaiMoment,
  referenceDateInDubai,
} from '../../../../../shared/time/DubaiTime';

export const EVENT_PERIODS = ['all', 'today', 'week', 'month', 'year'] as const;

export type EventPeriod = (typeof EVENT_PERIODS)[number];

/** Anything unrecognised, blank or the literal string "null" means "all". */
export const normalizePeriod = (period: string | undefined): EventPeriod => {
  const normalized = period ? String(period).toLowerCase().trim() : 'all';

  if (!normalized || normalized === 'null') return 'all';

  return (EVENT_PERIODS as readonly string[]).includes(normalized)
    ? (normalized as EventPeriod)
    : 'all';
};

// The bounds are rendered in UTC. The same two values are then reused to
// re-check each event's Dubai date, matching how the feeds service behaves.
const toRange = (from: DubaiMoment, to: DubaiMoment): EventDateRange => ({
  from: from.utc().format(DATE_ONLY_FORMAT),
  to: to.utc().format(DATE_ONLY_FORMAT),
});

/**
 * Calendar window a period covers, anchored on `date` when given and on today in
 * Dubai otherwise. Null means "no date filter at all".
 *
 * Two details are carried over from the feeds service because the stored dates
 * were written against them: weeks start on Monday, and the month and year
 * windows start a day late, which compensated for a timezone shift in the
 * original implementation.
 */
export const calculateDateRange = (
  period: EventPeriod,
  date?: string,
): EventDateRange | null => {
  if (period === 'all') return null;

  const reference = referenceDateInDubai(date);

  switch (period) {
    case 'today':
      return toRange(
        reference.clone().startOf('day'),
        reference.clone().endOf('day'),
      );
    case 'week':
      return toRange(
        reference.clone().startOf('isoWeek'),
        reference.clone().endOf('isoWeek'),
      );
    case 'month':
      return toRange(
        reference.clone().startOf('month').add(1, 'day'),
        reference.clone().endOf('month'),
      );
    case 'year':
      return toRange(
        reference.clone().startOf('year').add(1, 'day'),
        reference.clone().endOf('year'),
      );
  }
};
