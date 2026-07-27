import { ApiProperty } from '@nestjs/swagger';

export class UpdateCityRequest {
  @ApiProperty({ example: 'Lahore', maxLength: 255 })
  name!: string;

  @ApiProperty({
    example: 'https://cdn.example.com/cities/lahore.png',
    maxLength: 2048,
  })
  imageUrl!: string;
}
