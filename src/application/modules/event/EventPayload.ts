import { ApiProperty, ApiPropertyOptional, OmitType } from '@nestjs/swagger';

/**
 * An event as the API returns it: the stored row, with `start_time` and
 * `event_date` rendered in Dubai local time by the endpoints that convert them.
 */
export class EventPayload {
  @ApiProperty({ example: 12 })
  id!: number;

  @ApiProperty({ example: 'Broker Breakfast Briefing' })
  event_name!: string;

  @ApiProperty({ example: '2026-05-19T10:00:00+04:00', nullable: true })
  start_time!: string | null;

  @ApiProperty({ example: '2026-05-19T00:00:00+04:00', nullable: true })
  event_date!: string | null;

  @ApiProperty({ example: 'Ramada Residences, Business Bay', nullable: true })
  venue!: string | null;

  @ApiProperty({
    example: 'https://invespy.io/events/broker-breakfast',
    nullable: true,
  })
  cta!: string | null;

  @ApiProperty({ example: 'RSVP now', nullable: true })
  cta_caption!: string | null;

  @ApiProperty({ example: 'Ramada Residences by Wyndham', nullable: true })
  project!: string | null;

  @ApiProperty({
    example: 'https://invespy.io/projects/ramada',
    nullable: true,
  })
  link!: string | null;

  @ApiProperty({ example: 'Wyndham', nullable: true })
  developer!: string | null;

  @ApiProperty({ example: 'Business Bay', nullable: true })
  community!: string | null;

  @ApiProperty({ example: 'Dubai', nullable: true })
  city!: string | null;

  @ApiProperty({
    example:
      'https://dkneumcx0kith.cloudfront.net/uploads/events/images/1-flyer.png',
    nullable: true,
  })
  attachment!: string | null;

  @ApiPropertyOptional({
    example:
      'https://dkneumcx0kith.cloudfront.net/uploads/events/images/1-carousel.png',
    nullable: true,
  })
  crousal_image?: string | null;

  @ApiProperty({ example: 1, description: '1 = active, 0 = inactive' })
  is_active!: number;

  @ApiProperty({ example: 1, description: '1 = published, 0 = draft' })
  is_publish!: number;

  @ApiProperty({ example: false })
  is_featured!: boolean;

  @ApiProperty({ example: 0 })
  is_deleted!: number;

  @ApiProperty({ example: 41 })
  created_by!: number;

  @ApiProperty({ example: 41, nullable: true })
  modified_by!: number | null;

  @ApiProperty({ type: String, format: 'date-time' })
  createdAt!: Date | string;

  @ApiProperty({ type: String, format: 'date-time' })
  updatedAt!: Date | string;
}

/** Single-event read; `is_featured` is not among the selected columns. */
export class EventDetailPayload extends OmitType(EventPayload, [
  'is_featured',
] as const) {}

/** Post-update read; neither `is_featured` nor `is_publish` is selected. */
export class UpdatedEventPayload extends OmitType(EventPayload, [
  'is_featured',
  'is_publish',
] as const) {}

/** Listing entry enriched with the project the event belongs to. */
export class PeriodEventPayload extends EventPayload {
  @ApiProperty({
    nullable: true,
    description:
      'Project record from the projects service, or null when the lookup found nothing or failed.',
  })
  project_details!: unknown;
}
