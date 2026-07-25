import { ApiProperty } from '@nestjs/swagger';
import { AmenityReadModel } from '../../../../../infrastructure/queries/abstraction/IAmenityQueries';

export class GetAmenitiesResponseItem {
  @ApiProperty({ example: 1 })
  id!: number;

  @ApiProperty({ example: 'Swimming Pool' })
  name!: string;

  @ApiProperty({ example: 'https://cdn.example.com/pool.png' })
  images!: string;
}

export class GetAmenitiesResponse {
  @ApiProperty({ type: [GetAmenitiesResponseItem] })
  items!: GetAmenitiesResponseItem[];

  static from(amenities: AmenityReadModel[]): GetAmenitiesResponse {
    const response = new GetAmenitiesResponse();
    response.items = amenities.map((amenity) => ({
      id: amenity.id,
      name: amenity.name,
      images: amenity.images,
    }));
    return response;
  }
}
