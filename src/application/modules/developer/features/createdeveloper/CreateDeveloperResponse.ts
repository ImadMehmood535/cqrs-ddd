import { ApiProperty } from '@nestjs/swagger';
import { Developer } from '@domain/aggregates/DeveloperAggregate/Developer';

export class CreateDeveloperResponse {
  @ApiProperty({ example: 1 })
  id!: number;

  @ApiProperty({ example: 'Emaar' })
  name!: string;

  @ApiProperty({ example: 'Leading developer', nullable: true })
  bio!: string | null;

  @ApiProperty({
    example: ['https://cdn.example.com/dev/1.png'],
    type: [String],
  })
  images!: string[];

  @ApiProperty({ example: false })
  featured!: boolean;

  @ApiProperty({ example: true })
  isActive!: boolean;

  static fromDomain(developer: Developer): CreateDeveloperResponse {
    const response = new CreateDeveloperResponse();
    response.id = developer.id as number;
    response.name = developer.name;
    response.bio = developer.bio;
    response.images = developer.images;
    response.featured = developer.featured;
    response.isActive = developer.isActive;
    return response;
  }
}
