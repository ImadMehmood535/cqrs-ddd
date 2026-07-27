import { ApiProperty } from '@nestjs/swagger';
import { Project } from '@domain/aggregates/ProjectAggregate/Project';

export class UpdateProjectResponse {
  @ApiProperty({ example: 1 })
  id!: number;

  @ApiProperty({ example: 'Marina Heights' })
  projectName!: string;

  @ApiProperty({ example: 'marina-heights' })
  slug!: string;

  @ApiProperty({ nullable: true })
  aboutTitle!: string | null;

  @ApiProperty({ nullable: true })
  projectBanner!: string | null;

  @ApiProperty({ nullable: true })
  amenitiesTitle!: string | null;

  @ApiProperty({ nullable: true })
  nearbyTitle!: string | null;

  @ApiProperty({ nullable: true })
  mapTitle!: string | null;

  @ApiProperty({ nullable: true })
  lifestyleTitle!: string | null;

  @ApiProperty({ nullable: true })
  documentsTitle!: string | null;

  @ApiProperty({ nullable: true })
  galleryTitle!: string | null;

  @ApiProperty({ nullable: true })
  paymentTitle!: string | null;

  @ApiProperty({ nullable: true })
  projectConstructionUpdate!: string | null;

  @ApiProperty({ nullable: true })
  commissionTitle!: string | null;

  @ApiProperty({ nullable: true })
  location!: string | null;

  @ApiProperty({ nullable: true })
  projectType!: string | null;

  @ApiProperty({ nullable: true })
  description!: string | null;

  @ApiProperty({ nullable: true, example: 1500000 })
  startingPrice!: number | null;

  @ApiProperty({ nullable: true })
  estimation!: string | null;

  @ApiProperty({ nullable: true })
  locationLink!: string | null;

  @ApiProperty({ nullable: true })
  estimatedRentalRoi!: string | null;

  @ApiProperty({ nullable: true })
  thirdParty!: string | null;

  @ApiProperty({ example: false })
  isPublish!: boolean;

  @ApiProperty({ example: 1 })
  developerId!: number;

  static fromDomain(project: Project): UpdateProjectResponse {
    return Object.assign(new UpdateProjectResponse(), {
      id: project.id as number,
      ...project.props,
    });
  }
}
