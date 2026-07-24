import { ApiProperty } from '@nestjs/swagger';
import { Bedroom } from '../../../../../domain/aggregates/BedroomAggregate/Bedroom';

export class GetBedroomResponse {
  @ApiProperty({ example: 1 })
  id!: number;

  @ApiProperty({ example: 'Master bedroom' })
  name!: string;

  @ApiProperty({ example: 18 })
  area!: number;

  static fromDomain(bedroom: Bedroom): GetBedroomResponse {
    const response = new GetBedroomResponse();
    response.id = bedroom.id as number;
    response.name = bedroom.name;
    response.area = bedroom.area;
    return response;
  }
}
