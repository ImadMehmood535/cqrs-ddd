export const EVENT_FORM_SYNC = Symbol('EVENT_FORM_SYNC');

export interface EventStatusChange {
  isActive?: number;
  isPublish?: number;
  isDeleted?: number;
  modifiedBy: number | null;
}

/**
 * Keeps an event's RSVP form in step with the event itself. A form has no life
 * of its own: it follows the event's active/publish/deleted flags and its link
 * follows the event's CTA.
 */
export interface IEventFormSync {
  applyEventStatus(
    eventId: string | number,
    change: EventStatusChange,
  ): Promise<void>;

  softDeleteForEvents(
    eventIds: (string | number)[],
    modifiedBy: number | null,
  ): Promise<void>;

  /** Repoints the form's link at the event's CTA, or back at the form's own page. */
  pointLinkAtEventCta(
    eventId: string | number,
    cta: string | null | undefined,
    modifiedBy: number | null,
  ): Promise<void>;
}
