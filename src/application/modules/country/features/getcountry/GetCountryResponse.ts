import { ApiProperty } from '@nestjs/swagger';
import { CountryReadModel } from '@infrastructure/queries/abstraction/ICountryQueries';

export class GetCountryResponseCity {
  @ApiProperty({ example: 1 })
  id!: number;

  @ApiProperty({ example: 'Lahore' })
  name!: string;

  @ApiProperty({ example: 'https://cdn.example.com/cities/lahore.png' })
  imageUrl!: string;
}

export class GetCountryResponse {
  @ApiProperty({ example: 1 })
  id!: number;

  @ApiProperty({ example: 'Pakistan' })
  name!: string;

  @ApiProperty({ example: 'https://cdn.example.com/flags/pk.png' })
  imageUrl!: string;

  @ApiProperty({ type: [GetCountryResponseCity] })
  cities!: GetCountryResponseCity[];

  static from(country: CountryReadModel): GetCountryResponse {
    const response = new GetCountryResponse();
    response.id = country.id;
    response.name = country.name;
    response.imageUrl = country.imageUrl;
    response.cities = country.cities.map((city) => ({
      id: city.id,
      name: city.name,
      imageUrl: city.imageUrl,
    }));
    return response;
  }
}
