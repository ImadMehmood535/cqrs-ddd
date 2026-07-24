import { ApiProperty } from '@nestjs/swagger';
import { Bedroom } from '../../../../../domain/aggregates/BedroomAggregate/Bedroom';

export class ChangeBedroomResponse {
  @ApiProperty({ example: 1 })
  id!: number;

  @ApiProperty({ example: 'Guest bedroom' })
  name!: string;

  @ApiProperty({ example: 14 })
  area!: number;

  static fromDomain(bedroom: Bedroom): ChangeBedroomResponse {
    const response = new ChangeBedroomResponse();
    response.id = bedroom.id as number;
    response.name = bedroom.name;
    response.area = bedroom.area;
    return response;
  }
}
