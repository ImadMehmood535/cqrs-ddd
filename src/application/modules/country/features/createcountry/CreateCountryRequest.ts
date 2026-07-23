import { ApiProperty } from '@nestjs/swagger';

export class CreateCountryRequest {
  @ApiProperty({ example: 'Pakistan', maxLength: 255 })
  name!: string;

  @ApiProperty({
    example: 'https://cdn.example.com/flags/pk.png',
    maxLength: 2048,
  })
  imageUrl!: string;
}
