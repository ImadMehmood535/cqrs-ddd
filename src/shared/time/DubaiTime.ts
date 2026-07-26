import * as moment from 'moment-timezone';

export const DUBAI_TIMEZONE = 'Asia/Dubai';
export const DATE_ONLY_FORMAT = 'YYYY-MM-DD';

/** An instant in Dubai local time. Callers need not depend on the date library. */
export type DubaiMoment = moment.Moment;

// Bare clock times such as "19:30" or "19:30:00", which some rows store in
// `start_time` instead of a full timestamp.
const BARE_TIME_PATTERN = /^\d{1,2}:\d{2}(:\d{2})?$/;
const BARE_TIME_FORMATS = ['HH:mm', 'HH:mm:ss'];

/**
 * Coerces the loosely formatted timestamps held in the `tbl_events` string
 * columns into something `moment.utc` parses: "YYYY-MM-DD HH:mm:ss" gains its
 * `T`, a space before a UTC offset is dropped and a `+00:00` offset becomes `Z`.
 */
const normalize = (value: string | number | Date): string =>
  String(value)
    .replace(/(\d{4}-\d{2}-\d{2})\s+(\d{2}:\d{2}:\d{2})/, '$1T$2')
    .replace(/\s+([+-]\d{2}:\d{2})$/, '$1')
    .replace(/\+00:00$/, 'Z');

/** Parses a stored UTC timestamp into Dubai local time, or null when unparseable. */
export const toDubaiMoment = (
  value: string | null | undefined,
): moment.Moment | null => {
  if (!value) return null;

  const parsed = moment.utc(normalize(value));
  return parsed.isValid() ? parsed.tz(DUBAI_TIMEZONE) : null;
};

/**
 * Same as `toDubaiMoment` but also accepts a bare clock time, which is read as
 * a time-of-day in Dubai rather than as a UTC instant.
 */
export const toDubaiMomentAllowingBareTime = (
  value: string | null | undefined,
): moment.Moment | null => {
  if (!value) return null;

  const trimmed = String(value).trim();
  if (BARE_TIME_PATTERN.test(trimmed)) {
    const parsedTime = moment.tz(
      trimmed,
      BARE_TIME_FORMATS,
      true,
      DUBAI_TIMEZONE,
    );
    return parsedTime.isValid() ? parsedTime : null;
  }

  return toDubaiMoment(value);
};

/**
 * Formats a stored timestamp as Dubai local time. Unparseable values are handed
 * back untouched so a malformed row still round-trips through the API.
 */
export const toDubaiTimeString = <T extends string | null | undefined>(
  value: T,
): T | string => {
  if (!value) return value;

  const parsed = toDubaiMoment(value);
  return parsed ? parsed.format() : value;
};

export const nowInDubai = (): moment.Moment => moment.tz(DUBAI_TIMEZONE);

/** Reads a caller-supplied date as a Dubai calendar date, today if unreadable. */
export const referenceDateInDubai = (
  value: string | null | undefined,
): moment.Moment => {
  const trimmed = typeof value === 'string' ? value.trim() : '';
  if (!trimmed) return nowInDubai();

  const parsed = moment.tz(trimmed, DUBAI_TIMEZONE);
  return parsed.isValid() ? parsed : nowInDubai();
};

/** Last-resort grouping key for a date the Dubai conversion could not read. */
export const rawDateKey = (value: string): string =>
  moment(value).format(DATE_ONLY_FORMAT);

/**
 * Combines an event's date with its start time so an event is only "upcoming"
 * once its start time has passed, not merely once its date has.
 */
export const combineDateAndTime = (
  date: moment.Moment,
  time: moment.Moment | null,
): moment.Moment =>
  time && time.isValid()
    ? date
        .clone()
        .hour(time.hour())
        .minute(time.minute())
        .second(time.second())
        .millisecond(time.millisecond())
    : date.clone().startOf('day');
