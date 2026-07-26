import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';

export class GetEventsDropdownRequest {
  @ApiPropertyOptional({ example: '1', description: 'Defaults to 1.' })
  @IsOptional()
  @IsString()
  page?: string;

  @ApiPropertyOptional({
    example: '20',
    description: 'Defaults to 20, capped at 50.',
  })
  @IsOptional()
  @IsString()
  limit?: string;

  @ApiPropertyOptional({
    example: 'ramada',
    description: 'Matched against the event name.',
  })
  @IsOptional()
  @IsString()
  search?: string;

  @ApiPropertyOptional({
    example: 'true',
    description:
      'When truthy, hides events that already have an RSVP form, so the list only offers events a form can still be created for.',
  })
  @IsOptional()
  @IsString()
  excludeWithForm?: string;
}
