import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';
import { EVENT_PERIODS } from './EventPeriod';

export class GetEventsByPeriodRequest {
  @ApiPropertyOptional({
    enum: EVENT_PERIODS,
    description: 'Defaults to "all"; anything unrecognised is read as "all".',
  })
  @IsOptional()
  @IsString()
  period?: string;

  @ApiPropertyOptional({
    example: '2026-05-19',
    description:
      'Date the period is anchored on. Defaults to today in Dubai, and falls back to it when unreadable.',
  })
  @IsOptional()
  @IsString()
  date?: string;
}
