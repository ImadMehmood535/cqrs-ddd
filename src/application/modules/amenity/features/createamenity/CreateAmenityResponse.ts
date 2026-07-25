import { ApiProperty } from '@nestjs/swagger';
import { Amenity } from '../../../../../domain/aggregates/AmenityAggregate/Amenity';

export class CreateAmenityResponse {
  @ApiProperty({ example: 1 })
  id!: number;

  @ApiProperty({ example: 'Swimming Pool' })
  name!: string;

  @ApiProperty({ example: 'https://cdn.example.com/pool.png' })
  images!: string;

  static fromDomain(amenity: Amenity): CreateAmenityResponse {
    const response = new CreateAmenityResponse();
    response.id = amenity.id as number;
    response.name = amenity.name;
    response.images = amenity.images;
    return response;
  }
}
