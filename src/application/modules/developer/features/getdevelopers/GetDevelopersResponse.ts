import { ApiProperty } from '@nestjs/swagger';
import { DeveloperReadModel } from '@infrastructure/queries/abstraction/IDeveloperQueries';

export class GetDevelopersResponseItem {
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
}

export class GetDevelopersResponse {
  @ApiProperty({ type: [GetDevelopersResponseItem] })
  items!: GetDevelopersResponseItem[];

  static from(developers: DeveloperReadModel[]): GetDevelopersResponse {
    const response = new GetDevelopersResponse();
    response.items = developers.map((developer) => ({
      id: developer.id,
      name: developer.name,
      bio: developer.bio,
      images: developer.images,
      featured: developer.featured,
      isActive: developer.isActive,
      createdAt: developer.createdAt,
      updatedAt: developer.updatedAt,
    }));
    return response;
  }
}
