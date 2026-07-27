import { ApiProperty } from '@nestjs/swagger';
import { ProjectReadModel } from '@infrastructure/queries/abstraction/IProjectQueries';

export class GetDeveloperProjectsResponseItem {
  @ApiProperty({ example: 1 })
  id!: number;

  @ApiProperty({ example: 'Marina Heights' })
  projectName!: string;

  @ApiProperty({ example: 'marina-heights' })
  slug!: string;

  @ApiProperty({ example: false })
  isPublish!: boolean;

  @ApiProperty({ example: 1 })
  developerId!: number;

  @ApiProperty({ example: '2026-07-25T00:00:00.000Z' })
  createdAt!: string;

  @ApiProperty({ example: '2026-07-25T00:00:00.000Z' })
  updatedAt!: string;
}

export class GetDeveloperProjectsResponse {
  @ApiProperty({ example: 1 })
  developerId!: number;

  @ApiProperty({ type: [GetDeveloperProjectsResponseItem] })
  items!: GetDeveloperProjectsResponseItem[];

  static from(
    developerId: number,
    projects: ProjectReadModel[],
  ): GetDeveloperProjectsResponse {
    const response = new GetDeveloperProjectsResponse();
    response.developerId = developerId;
    response.items = projects.map((project) => ({
      id: project.id,
      projectName: project.projectName,
      slug: project.slug,
      isPublish: project.isPublish,
      developerId: project.developerId,
      createdAt: project.createdAt,
      updatedAt: project.updatedAt,
    }));
    return response;
  }
}
