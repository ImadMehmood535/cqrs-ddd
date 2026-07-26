export const EVENT_QUERIES = Symbol('EVENT_QUERIES');

/** A `tbl_events` row exactly as the API hands it back. */
export interface EventRecord {
  id: number;
  event_name: string;
  start_time: string | null;
  event_date: string | null;
  venue: string | null;
  cta: string | null;
  attachment: string | null;
  crousal_image?: string | null;
  project: string | null;
  cta_caption: string | null;
  link: string | null;
  developer: string | null;
  community: string | null;
  city: string | null;
  is_active: number;
  is_publish: number;
  is_featured: boolean;
  is_deleted: number;
  created_by: number;
  modified_by: number | null;
  createdAt: Date | string;
  updatedAt: Date | string;
}

// The single-event reads select explicit column lists that leave some flags out.
// The omissions are part of the published response shape, so they are modelled
// rather than smoothed over.
export type EventDetailRecord = Omit<EventRecord, 'is_featured'>;
export type UpdatedEventRecord = Omit<
  EventRecord,
  'is_featured' | 'is_publish'
>;

export interface EventDropdownRecord {
  id: number;
  event_name: string;
}

export interface EventPage {
  records: EventRecord[];
  totalRecords: number;
  totalActive: number;
  totalInactive: number;
  totalDraft: number;
}

export interface EventDropdownPage {
  records: EventDropdownRecord[];
  totalRecords: number;
}

export interface AdminEventListCriteria {
  search: string;
  limit: number;
  offset: number;
}

export interface DropdownCriteria {
  search: string;
  excludeWithForm: boolean;
  limit: number;
  offset: number;
}

/** Inclusive `YYYY-MM-DD` bounds compared against `DATE(event_date)`. */
export interface EventDateRange {
  from: string;
  to: string;
}

export interface IEventQueries {
  /** Admin listing: every event that is not deleted, whatever its status. */
  listForAdmin(criteria: AdminEventListCriteria): Promise<EventPage>;

  listForDropdown(criteria: DropdownCriteria): Promise<EventDropdownPage>;

  /** Live events only, optionally narrowed to a date range. */
  listPublished(range?: EventDateRange): Promise<EventRecord[]>;

  listPublishedByDeveloper(developerName: string): Promise<EventRecord[]>;

  findDetailById(id: string): Promise<EventDetailRecord | null>;

  findUpdatedById(id: string): Promise<UpdatedEventRecord | null>;
}
