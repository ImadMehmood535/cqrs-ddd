import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';

export class CreateAmenityRequest {
  // Required-ness (and its message) is enforced by the Amenity aggregate;
  // the validator only guards the type so a non-string can't reach the domain.
  @ApiProperty({ example: 'Swimming Pool', maxLength: 255 })
  @IsOptional()
  @IsString()
  name!: string;

  @ApiPropertyOptional({
    description:
      'External image URL. Provide this instead of uploading a file; ' +
      'when omitted, the uploaded `images` file is used.',
    example: 'https://cdn.example.com/pool.png',
  })
  @IsOptional()
  @IsString()
  image_url?: string;

  @ApiPropertyOptional({
    type: 'string',
    format: 'binary',
    description: 'Image file to upload (multipart field name: `images`).',
  })
  images?: unknown;
}
