import { ApiProperty } from '@nestjs/swagger';

export class CreateProjectRequest {
  @ApiProperty({ example: 'Marina Heights', maxLength: 255 })
  projectName!: string;

  @ApiProperty({ example: 'marina-heights', maxLength: 255 })
  slug!: string;

  @ApiProperty({
    example: 'About Marina Heights',
    required: false,
    nullable: true,
  })
  aboutTitle?: string | null;

  @ApiProperty({
    example: 'https://cdn.example.com/projects/marina-banner.jpg',
    required: false,
    nullable: true,
  })
  projectBanner?: string | null;

  @ApiProperty({
    example: 'World-class Amenities',
    required: false,
    nullable: true,
  })
  amenitiesTitle?: string | null;

  @ApiProperty({
    example: 'Nearby Attractions',
    required: false,
    nullable: true,
  })
  nearbyTitle?: string | null;

  @ApiProperty({ example: 'Location Map', required: false, nullable: true })
  mapTitle?: string | null;

  @ApiProperty({ example: 'Luxury Lifestyle', required: false, nullable: true })
  lifestyleTitle?: string | null;

  @ApiProperty({
    example: 'Project Documents',
    required: false,
    nullable: true,
  })
  documentsTitle?: string | null;

  @ApiProperty({ example: 'Photo Gallery', required: false, nullable: true })
  galleryTitle?: string | null;

  @ApiProperty({ example: 'Payment Plan', required: false, nullable: true })
  paymentTitle?: string | null;

  @ApiProperty({
    example: 'Construction 60% complete',
    required: false,
    nullable: true,
  })
  projectConstructionUpdate?: string | null;

  @ApiProperty({ example: 'Agent Commission', required: false, nullable: true })
  commissionTitle?: string | null;

  @ApiProperty({ example: 'Dubai Marina', required: false, nullable: true })
  location?: string | null;

  @ApiProperty({ example: 'Apartment', required: false, nullable: true })
  projectType?: string | null;

  @ApiProperty({
    example: 'A premium waterfront development in the heart of Dubai Marina.',
    required: false,
    nullable: true,
  })
  description?: string | null;

  @ApiProperty({ example: 1500000, required: false, nullable: true })
  startingPrice?: number | null;

  @ApiProperty({ example: 'Q4 2027', required: false, nullable: true })
  estimation?: string | null;

  @ApiProperty({
    example: 'https://maps.google.com/?q=Dubai+Marina',
    required: false,
    nullable: true,
  })
  locationLink?: string | null;

  @ApiProperty({ example: '7%', required: false, nullable: true })
  estimatedRentalRoi?: string | null;

  @ApiProperty({ example: 'Third Party Co.', required: false, nullable: true })
  thirdParty?: string | null;

  @ApiProperty({ example: false, required: false, default: false })
  isPublish?: boolean;

  @ApiProperty({ example: 1, description: 'Owning developer id (must exist)' })
  developerId!: number;
}
