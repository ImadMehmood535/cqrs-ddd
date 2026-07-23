import { ApiProperty } from '@nestjs/swagger';
import { Country } from '@domain/aggregates/CountryAggregate/Country';

export class CreateCountryResponse {
  @ApiProperty({ example: 1 })
  id!: number;

  @ApiProperty({ example: 'Pakistan' })
  name!: string;

  @ApiProperty({ example: 'https://cdn.example.com/flags/pk.png' })
  imageUrl!: string;

  static fromDomain(country: Country): CreateCountryResponse {
    const response = new CreateCountryResponse();
    response.id = country.id as number;
    response.name = country.name;
    response.imageUrl = country.imageUrl;
    return response;
  }
}
