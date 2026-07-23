import { ApiProperty } from '@nestjs/swagger';
import { CityEntity } from '@domain/aggregates/CountryAggregate/CityEntity';

export class GetCitiesResponseItem {
  @ApiProperty({ example: 1 })
  id!: number;

  @ApiProperty({ example: 'Lahore' })
  name!: string;

  @ApiProperty({ example: 'https://cdn.example.com/cities/lahore.png' })
  imageUrl!: string;

  @ApiProperty({ example: 1 })
  countryId!: number;
}

export class GetCitiesResponse {
  @ApiProperty({ type: [GetCitiesResponseItem] })
  items!: GetCitiesResponseItem[];

  static fromDomain(cities: CityEntity[]): GetCitiesResponse {
    const response = new GetCitiesResponse();
    response.items = cities.map((city) => ({
      id: city.id as number,
      name: city.name,
      imageUrl: city.imageUrl,
      countryId: city.countryId,
    }));
    return response;
  }
}
