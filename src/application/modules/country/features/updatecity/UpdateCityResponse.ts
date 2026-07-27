import { ApiProperty } from '@nestjs/swagger';
import { CityEntity } from '@domain/aggregates/CountryAggregate/CityEntity';

export class UpdateCityResponse {
  @ApiProperty({ example: 1 })
  id!: number;

  @ApiProperty({ example: 'Lahore' })
  name!: string;

  @ApiProperty({ example: 'https://cdn.example.com/cities/lahore.png' })
  imageUrl!: string;

  @ApiProperty({ example: 1 })
  countryId!: number;

  static fromDomain(city: CityEntity): UpdateCityResponse {
    const response = new UpdateCityResponse();
    response.id = city.id as number;
    response.name = city.name;
    response.imageUrl = city.imageUrl;
    response.countryId = city.countryId;
    return response;
  }
}
