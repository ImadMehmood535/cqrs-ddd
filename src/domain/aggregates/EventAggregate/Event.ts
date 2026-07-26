import { DomainError } from '../../../shared/errors/DomainError';

/** Row shape the repository persists; keys match the `tbl_events` columns. */
export interface EventState {
  event_name: string;
  start_time: string;
  event_date: string;
  venue: string | null;
  cta: string | null;
  cta_caption: string | null;
  project: string | null;
  link: string | null;
  developer: string | null;
  community: string | null;
  city: string | null;
  attachment: string | null;
  crousal_image: string | null;
  is_active: number;
  is_publish: number;
  is_featured: boolean;
  is_deleted: number;
  created_by: number;
  modified_by: number | null;
}

/** Values accepted when a new event is created. */
export interface NewEvent {
  eventName?: string;
  startTime?: string;
  eventDate?: string;
  venue?: string;
  cta?: string;
  ctaCaption?: string;
  project?: string;
  link?: string;
  developer?: string;
  community?: string;
  city?: string;
  attachment?: string | null;
  crousalImage?: string | null;
  isActive?: number;
  isPublish?: number;
  isFeatured?: boolean;
  createdBy: number;
}

/**
 * Values a caller may change on an existing event. A field left `undefined` is
 * untouched, which is what lets a partial multipart update leave the rest of the
 * row alone.
 */
export interface EventChanges {
  eventName?: string;
  startTime?: string;
  eventDate?: string;
  venue?: string;
  cta?: string;
  ctaCaption?: string;
  project?: string;
  link?: string;
  developer?: string;
  community?: string;
  city?: string;
  attachment?: string;
  crousalImage?: string | null;
  isActive?: number;
  isPublish?: number;
  isFeatured?: boolean;
}

/**
 * The three fields an event cannot exist without. Exposed separately so a caller
 * that has other work to do first can still reject an incomplete request before
 * doing it.
 */
export const assertEventIsComplete = (input: {
  eventName?: string;
  startTime?: string;
  eventDate?: string;
}): void => {
  if (!input.eventName || !input.startTime || !input.eventDate) {
    throw new DomainError(
      'Event name, start time, and event date are required.',
    );
  }
};

export class Event {
  private constructor(
    private readonly _id: number | null,
    private readonly state: EventState,
  ) {}

  static create(input: NewEvent): Event {
    assertEventIsComplete(input);

    return new Event(null, {
      // Guaranteed present by assertEventIsComplete above.
      event_name: input.eventName as string,
      start_time: String(input.startTime),
      event_date: String(input.eventDate),
      // On create an empty string is stored as NULL; on update it is kept
      // verbatim, so the two paths deliberately differ here.
      venue: input.venue || null,
      cta: input.cta || null,
      cta_caption: input.ctaCaption || null,
      project: input.project || null,
      link: input.link || null,
      developer: input.developer || null,
      community: input.community || null,
      city: input.city || null,
      attachment: input.attachment ?? null,
      crousal_image: input.crousalImage ?? null,
      is_active: input.isActive ?? 1,
      is_publish: input.isPublish ?? 1,
      is_featured: input.isFeatured ?? false,
      is_deleted: 0,
      created_by: input.createdBy,
      modified_by: null,
    });
  }

  static rehydrate(id: number, state: EventState): Event {
    return new Event(id, { ...state });
  }

  get id(): number | null {
    return this._id;
  }

  get name(): string {
    return this.state.event_name;
  }

  get attachment(): string | null {
    return this.state.attachment;
  }

  get isActive(): number {
    return this.state.is_active;
  }

  get isPublish(): number {
    return this.state.is_publish;
  }

  apply(changes: EventChanges, modifiedBy: number): void {
    if (changes.eventName !== undefined)
      this.state.event_name = changes.eventName;
    if (changes.startTime !== undefined)
      this.state.start_time = String(changes.startTime);
    if (changes.eventDate !== undefined)
      this.state.event_date = String(changes.eventDate);
    if (changes.venue !== undefined) this.state.venue = changes.venue;
    if (changes.cta !== undefined) this.state.cta = changes.cta;
    if (changes.ctaCaption !== undefined)
      this.state.cta_caption = changes.ctaCaption;
    if (changes.project !== undefined) this.state.project = changes.project;
    if (changes.link !== undefined) this.state.link = changes.link;
    if (changes.developer !== undefined)
      this.state.developer = changes.developer;
    if (changes.community !== undefined)
      this.state.community = changes.community;
    if (changes.city !== undefined) this.state.city = changes.city;
    if (changes.attachment !== undefined)
      this.state.attachment = changes.attachment;
    if (changes.crousalImage !== undefined)
      this.state.crousal_image = changes.crousalImage;
    if (changes.isActive !== undefined) this.state.is_active = changes.isActive;
    if (changes.isPublish !== undefined)
      this.state.is_publish = changes.isPublish;
    if (changes.isFeatured !== undefined)
      this.state.is_featured = changes.isFeatured;

    this.state.modified_by = modifiedBy;
  }

  /**
   * Events are never removed, only flagged. The CTA is cleared at the same time
   * so a deleted event stops linking to its RSVP form.
   */
  softDelete(modifiedBy: number): void {
    this.state.is_deleted = 1;
    this.state.cta = null;
    this.state.modified_by = modifiedBy;
  }

  toState(): EventState {
    return { ...this.state };
  }
}
