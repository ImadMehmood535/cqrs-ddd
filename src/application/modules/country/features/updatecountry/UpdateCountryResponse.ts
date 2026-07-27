import { ApiProperty } from '@nestjs/swagger';
import { Country } from '@domain/aggregates/CountryAggregate/Country';

export class UpdateCountryResponse {
  @ApiProperty({ example: 1 })
  id!: number;

  @ApiProperty({ example: 'Pakistan' })
  name!: string;

  @ApiProperty({ example: 'https://cdn.example.com/flags/pk.png' })
  imageUrl!: string;

  static fromDomain(country: Country): UpdateCountryResponse {
    const response = new UpdateCountryResponse();
    response.id = country.id as number;
    response.name = country.name;
    response.imageUrl = country.imageUrl;
    return response;
  }
}
