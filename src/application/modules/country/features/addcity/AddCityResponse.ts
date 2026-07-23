import { ApiProperty } from '@nestjs/swagger';
import { CityEntity } from '@domain/aggregates/CountryAggregate/CityEntity';

export class AddCityResponseCity {
  @ApiProperty({ example: 1 })
  id!: number;

  @ApiProperty({ example: 'Lahore' })
  name!: string;

  @ApiProperty({ example: 'https://cdn.example.com/cities/lahore.png' })
  imageUrl!: string;
}

export class AddCityResponse {
  @ApiProperty({ example: 1 })
  countryId!: number;

  @ApiProperty({ type: AddCityResponseCity })
  city!: AddCityResponseCity;

  static from(city: CityEntity): AddCityResponse {
    const response = new AddCityResponse();
    response.countryId = city.countryId;
    response.city = {
      id: city.id as number,
      name: city.name,
      imageUrl: city.imageUrl,
    };
    return response;
  }
}
