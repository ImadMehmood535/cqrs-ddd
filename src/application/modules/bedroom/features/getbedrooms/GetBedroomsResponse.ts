import { ApiProperty } from '@nestjs/swagger';
import { Bedroom } from '../../../../../domain/aggregates/BedroomAggregate/Bedroom';

export class GetBedroomsResponseItem {
  @ApiProperty({ example: 1 })
  id!: number;

  @ApiProperty({ example: 'Master bedroom' })
  name!: string;

  @ApiProperty({ example: 18 })
  area!: number;
}

export class GetBedroomsResponse {
  @ApiProperty({ type: [GetBedroomsResponseItem] })
  items!: GetBedroomsResponseItem[];

  static fromDomain(bedrooms: Bedroom[]): GetBedroomsResponse {
    const response = new GetBedroomsResponse();
    response.items = bedrooms.map((bedroom) => ({
      id: bedroom.id as number,
      name: bedroom.name,
      area: bedroom.area,
    }));
    return response;
  }
}
