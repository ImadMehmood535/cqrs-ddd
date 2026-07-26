import { ApiPropertyOptional } from '@nestjs/swagger';
import { Allow, IsOptional, IsString } from 'class-validator';

/**
 * Update payload, sent as multipart/form-data when a file is attached. Every
 * field is optional: a field left out is untouched, which is what lets a partial
 * edit leave the rest of the event alone. Flag and id fields use `@Allow`
 * because a form sends them as strings while a JSON caller sends numbers.
 */
export class UpdateEventRequest {
  @ApiPropertyOptional({ example: 'Broker Breakfast Briefing' })
  @IsOptional()
  @IsString()
  event_name?: string;

  @ApiPropertyOptional({ example: '2026-05-19T00:00:00.000Z' })
  @IsOptional()
  @IsString()
  event_date?: string;

  @ApiPropertyOptional({ example: '2026-05-19T06:00:00.000Z' })
  @IsOptional()
  @IsString()
  start_time?: string;

  @ApiPropertyOptional({ example: 'Ramada Residences, Business Bay' })
  @IsOptional()
  @IsString()
  venue?: string;

  @ApiPropertyOptional({
    example: 'https://invespy.io/events/broker-breakfast',
  })
  @IsOptional()
  @IsString()
  cta?: string;

  @ApiPropertyOptional({ example: 'RSVP now' })
  @IsOptional()
  @IsString()
  cta_caption?: string;

  @ApiPropertyOptional({ example: 'Ramada Residences by Wyndham' })
  @IsOptional()
  @IsString()
  project?: string;

  @ApiPropertyOptional({ example: 'https://invespy.io/projects/ramada' })
  @IsOptional()
  @IsString()
  link?: string;

  @ApiPropertyOptional({ example: 'Wyndham' })
  @IsOptional()
  @IsString()
  developer?: string;

  @ApiPropertyOptional({ example: 'Business Bay' })
  @IsOptional()
  @IsString()
  community?: string;

  @ApiPropertyOptional({ example: 'Dubai' })
  @IsOptional()
  @IsString()
  city?: string;

  @ApiPropertyOptional({
    example: 3,
    description:
      'Library folder an uploaded file is filed under. Required with any upload.',
  })
  @Allow()
  folder_id?: string | number;

  @ApiPropertyOptional({
    description:
      'Existing image URL to use instead of uploading an `attachment` file.',
  })
  @IsOptional()
  @IsString()
  attachment_url?: string;

  @ApiPropertyOptional({
    description:
      'Carousel image URL. Send an empty string to clear the current carousel image.',
  })
  @IsOptional()
  @IsString()
  crousal_image_url?: string;

  @ApiPropertyOptional({
    deprecated: true,
    description: 'Legacy alias for `crousal_image_url`.',
  })
  @IsOptional()
  @IsString()
  crousal_attachment_url?: string;

  @ApiPropertyOptional({
    example: 87,
    description: 'Library asset to use as the carousel image.',
  })
  @Allow()
  crousal_image_id?: string | number;

  @ApiPropertyOptional({ example: 1 })
  @Allow()
  is_active?: string | number;

  @ApiPropertyOptional({ example: 1 })
  @Allow()
  is_publish?: string | number;

  @ApiPropertyOptional({ example: false })
  @Allow()
  is_featured?: string | number | boolean;

  @ApiPropertyOptional({
    type: 'string',
    format: 'binary',
    description: 'Image file to upload (multipart field name: `attachment`).',
  })
  attachment?: unknown;

  @ApiPropertyOptional({
    type: 'string',
    format: 'binary',
    description:
      'Carousel image to upload (multipart field name: `crousal_image`).',
  })
  crousal_image?: unknown;
}
