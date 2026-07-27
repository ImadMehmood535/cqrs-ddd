import { ApiProperty } from '@nestjs/swagger';

export class UpdateDeveloperRequest {
  @ApiProperty({ example: 'Emaar Properties', maxLength: 255 })
  name!: string;

  @ApiProperty({
    example: 'One of the largest real estate developers in the UAE.',
    required: false,
    nullable: true,
  })
  bio?: string | null;

  @ApiProperty({
    example: [
      'https://cdn.example.com/developers/emaar-1.jpg',
      'https://cdn.example.com/developers/emaar-2.jpg',
    ],
    type: [String],
    required: false,
  })
  images?: string[];

  @ApiProperty({ example: true, required: false, default: false })
  featured?: boolean;

  @ApiProperty({ example: true, required: false, default: true })
  isActive?: boolean;
}
