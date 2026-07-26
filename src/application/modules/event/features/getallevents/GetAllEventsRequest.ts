import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';

export class GetAllEventsRequest {
  @ApiPropertyOptional({ example: '1', description: 'Defaults to 1.' })
  @IsOptional()
  @IsString()
  page?: string;

  @ApiPropertyOptional({ example: '10', description: 'Defaults to 10.' })
  @IsOptional()
  @IsString()
  limit?: string;

  @ApiPropertyOptional({
    example: 'ramada',
    description:
      'Matched against event name, project, developer, community and city.',
  })
  @IsOptional()
  @IsString()
  search?: string;
}
