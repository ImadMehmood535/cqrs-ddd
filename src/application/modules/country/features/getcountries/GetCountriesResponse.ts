import { ApiProperty } from '@nestjs/swagger';
import { CountryReadModel } from '@infrastructure/queries/abstraction/ICountryQueries';

export class GetCountriesResponseCity {
  @ApiProperty({ example: 1 })
  id!: number;

  @ApiProperty({ example: 'Lahore' })
  name!: string;

  @ApiProperty({ example: 'https://cdn.example.com/cities/lahore.png' })
  imageUrl!: string;
}

export class GetCountriesResponseItem {
  @ApiProperty({ example: 1 })
  id!: number;

  @ApiProperty({ example: 'Pakistan' })
  name!: string;

  @ApiProperty({ example: 'https://cdn.example.com/flags/pk.png' })
  imageUrl!: string;

  @ApiProperty({ type: [GetCountriesResponseCity] })
  cities!: GetCountriesResponseCity[];
}

export class GetCountriesResponse {
  @ApiProperty({ type: [GetCountriesResponseItem] })
  items!: GetCountriesResponseItem[];

  static from(countries: CountryReadModel[]): GetCountriesResponse {
    const response = new GetCountriesResponse();
    response.items = countries.map((country) => ({
      id: country.id,
      name: country.name,
      imageUrl: country.imageUrl,
      cities: country.cities.map((city) => ({
        id: city.id,
        name: city.name,
        imageUrl: city.imageUrl,
      })),
    }));
    return response;
  }
}
