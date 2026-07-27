import { ApiProperty } from '@nestjs/swagger';
import { DeveloperReadModel } from '@infrastructure/queries/abstraction/IDeveloperQueries';

export class GetDeveloperResponse {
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

  @ApiProperty({ example: '2026-07-25T00:00:00.000Z' })
  createdAt!: string;

  @ApiProperty({ example: '2026-07-25T00:00:00.000Z' })
  updatedAt!: string;

  static from(developer: DeveloperReadModel): GetDeveloperResponse {
    const response = new GetDeveloperResponse();
    response.id = developer.id;
    response.name = developer.name;
    response.bio = developer.bio;
    response.images = developer.images;
    response.featured = developer.featured;
    response.isActive = developer.isActive;
    response.createdAt = developer.createdAt;
    response.updatedAt = developer.updatedAt;
    return response;
  }
}
